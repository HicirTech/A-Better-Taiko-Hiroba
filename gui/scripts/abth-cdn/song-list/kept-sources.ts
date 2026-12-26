import { isRecord } from "@abth/core";
import type { SourceId, SourceSongs } from "./merge-songs";

/** A source's songs as last read, kept so that a read that fails loses nothing. */
export interface KeptSource<Id extends SourceId> {
  readonly readAt: string;
  /** When it was last asked, a read that failed included. */
  readonly triedAt: string;
  /** What the source was at, such as a commit, when that tells whether to read it again. */
  readonly version: string | null;
  readonly songs: SourceSongs[Id];
}

export type KeptSources = { readonly [Id in SourceId]?: KeptSource<Id> };

/** One song a line, so a day's change reads as such in the repository's history. */
export const linesOf = (songs: readonly unknown[]): string =>
  `[\n${songs.map((song) => JSON.stringify(song)).join(",\n")}\n]`;

export const keptText = ({ readAt, triedAt, version, songs }: KeptSource<SourceId>): string =>
  `{"readAt":${JSON.stringify(readAt)},"triedAt":${JSON.stringify(triedAt)},"version":${JSON.stringify(version)},"songs":${linesOf(songs)}}\n`;

/** A kept source as this job wrote it, or null for text that is none. */
export function keptIn<Id extends SourceId>(text: string): KeptSource<Id> | null {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  return isRecord(value) &&
    typeof value.readAt === "string" &&
    typeof value.triedAt === "string" &&
    (value.version === null || typeof value.version === "string") &&
    Array.isArray(value.songs)
    ? {
        readAt: value.readAt,
        triedAt: value.triedAt,
        version: value.version,
        songs: value.songs as SourceSongs[Id],
      }
    : null;
}
