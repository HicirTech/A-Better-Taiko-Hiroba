import {
  err,
  ok,
  parseRatingData,
  type RatingData,
  type RatingSystem,
  type Result,
  type Transport,
  withV1Supplement,
} from "@abth/core";

import type { SongCatalogueFailure } from "../song-catalogue";

// V1's data is some 400 kilobytes, V2's some 1.1 megabytes.
const RATING_DATA_TIMEOUT_MS = 30_000;

/** A rating system's data, as the text its parser takes, and when it was asked for. */
export interface RatingDataRead {
  readonly text: string;
  readonly sentAt: number;
}

const get = (transport: Transport, url: string) =>
  transport.send({ method: "GET", url }, AbortSignal.timeout(RATING_DATA_TIMEOUT_MS));

/** A system's data, V1's filled in from `supplementUrl` where it answers; no address, no GET. */
export async function readRatingData(
  transport: Transport,
  system: RatingSystem,
  url: string | undefined,
  now: () => number = Date.now,
  supplementUrl?: string,
): Promise<Result<RatingDataRead, SongCatalogueFailure>> {
  if (url === undefined) {
    return err({ code: "notConfigured" });
  }
  const sentAt = now();
  const [sent, supplementSent] = await Promise.all([
    get(transport, url),
    supplementUrl !== undefined && system === "ourtaikoV1" ? get(transport, supplementUrl) : null,
  ]);
  if (!sent.ok) {
    return err({ code: sent.error.kind === "unreachable" ? "unreachable" : "timedOut" });
  }
  const text = new TextDecoder().decode(sent.value.body);
  if (sent.value.status !== 200 || ratingDataOf(system, text) === null) {
    return err({ code: "badAnswer" });
  }
  const supplement =
    supplementSent?.ok && supplementSent.value.status === 200 ? supplementSent.value.body : null;
  return ok({ text: supplement === null ? text : withSupplementText(text, supplement), sentAt });
}

/** OurTaiko's V1 text with the supplement's charts, or the text itself when it adds none. */
function withSupplementText(text: string, supplementBody: Uint8Array): string {
  try {
    const feed: unknown = JSON.parse(text);
    const merged = withV1Supplement(feed, JSON.parse(new TextDecoder().decode(supplementBody)));
    return merged === feed ? text : JSON.stringify(merged);
  } catch {
    return text;
  }
}

/** The system's data in `text`, or null when it holds no song. */
export function ratingDataOf(system: RatingSystem, text: string): RatingData | null {
  let answer: unknown;
  try {
    answer = JSON.parse(text);
  } catch {
    return null;
  }
  const data = parseRatingData(system, answer);
  return data !== null && data.songs.size > 0 ? data : null;
}
