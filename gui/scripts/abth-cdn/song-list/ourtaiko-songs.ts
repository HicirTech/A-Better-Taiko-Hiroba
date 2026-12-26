import { isRecord, isWholeNumber } from "@abth/core";
import type { PoliteSite } from "./polite-site";

export const OURTAIKO_ORIGIN = "https://cdn.ourtaiko.org";
const CHINA_SONGS_ADDRESS = `${OURTAIKO_ORIGIN}/api/cnsongs`;

/** A song of the China version, by its number on Hiroba. */
export interface ChinaSong {
  readonly songNo: string;
  readonly title: string;
  readonly titleZh: string;
}

/** OurTaiko's list of the China version's songs. */
export function parseChinaSongs(text: string): readonly ChinaSong[] {
  const entries: unknown = JSON.parse(text);
  if (!Array.isArray(entries)) {
    throw new Error("OurTaiko's list is no list");
  }
  return entries.flatMap((entry): ChinaSong[] => {
    if (
      !isRecord(entry) ||
      !isWholeNumber(entry.id) ||
      typeof entry.song_name_jp !== "string" ||
      typeof entry.song_name !== "string"
    ) {
      return [];
    }
    return [
      {
        songNo: String(entry.id),
        title: entry.song_name_jp.trim(),
        titleZh: entry.song_name.trim(),
      },
    ];
  });
}

export const readChinaSongs = async (site: PoliteSite): Promise<readonly ChinaSong[]> =>
  parseChinaSongs(await site.read(CHINA_SONGS_ADDRESS));
