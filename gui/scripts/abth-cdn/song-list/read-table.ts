import { titleKey } from "@abth/core";
import type { KeptSource, KeptSources } from "./kept-sources";
import { type SourceSongs, tieOfficial } from "./merge-songs";
import type { PoliteSite } from "./polite-site";
import type { SourceRead } from "./update-sources";
import {
  hasLeft,
  isAnnounced,
  isEventOnly,
  readWikiwikiSongs,
  type WikiwikiSong,
} from "./wikiwiki-songs";

type OtherSongs = Omit<SourceSongs, "wikiwiki">;

/** Where the wiki's table and the official list part. */
interface Parting {
  /** Official titles the table has no number for. */
  readonly waiting: readonly string[];
  /** Songs the table holds as playable and the official list does not. */
  readonly missing: readonly string[];
}

function partingOf(rows: readonly WikiwikiSong[], others: OtherSongs, now: Date): Parting {
  const shown = rows.filter(
    (row) => isAnnounced(row) && !hasLeft(row.note, now) && !isEventOnly(row.note),
  );
  const { bySongNo, unmatched } = tieOfficial(shown, others, now);
  return {
    waiting: unmatched,
    missing: shown.map(({ songNo }) => songNo).filter((songNo) => !bySongNo.has(songNo)),
  };
}

const songsOf = (others: KeptSources): OtherSongs => ({
  official: others.official?.songs ?? [],
  ourtaiko: others.ourtaiko?.songs ?? [],
  ese: others.ese?.songs ?? [],
  taikoWiki: others.taikoWiki?.songs ?? [],
});

/** What the official list shows and the kept table lacks: a line for the run's log, or null. */
export function newsForTable(kept: KeptSources, now: Date): string | null {
  if (kept.wikiwiki === undefined || kept.official === undefined) {
    return null;
  }
  const { waiting, gone } = newsOf(kept.wikiwiki, songsOf(kept), now);
  const songs = [...waiting, ...gone.map((songNo) => `#${songNo}`)];
  return songs.length === 0 ? null : `wikiwiki's table is worth a read, for ${songs.join(", ")}`;
}

/** Where the official list has moved past the table as last read. */
function newsOf(
  { songs, version }: KeptSource<"wikiwiki">,
  others: OtherSongs,
  now: Date,
): { readonly waiting: readonly string[]; readonly gone: readonly string[] } {
  const { waiting, missing } = partingOf(songs, others, now);
  const before = new Set((version ?? "").split(" "));
  return { waiting, gone: missing.filter((songNo) => !before.has(songNo)) };
}

/** wikiwiki's table, read only where the official list says it changed; null when nowhere. */
export async function readTable(
  site: PoliteSite,
  kept: KeptSource<"wikiwiki"> | undefined,
  others: KeptSources,
  now: Date,
): Promise<SourceRead<"wikiwiki"> | null> {
  const known = songsOf(others);
  const answerOf = (songs: readonly WikiwikiSong[]): SourceRead<"wikiwiki"> => ({
    songs,
    // Limited songs are missing for good: only a song that goes missing later is news.
    version: partingOf(songs, known, now).missing.join(" "),
  });
  if (kept === undefined) {
    return answerOf(await readWikiwikiSongs(site, [], () => true));
  }
  if (others.official === undefined) {
    return null;
  }
  const { waiting, gone } = newsOf(kept, known, now);
  if (waiting.length === 0 && gone.length === 0) {
    return null;
  }
  const titles = new Set(waiting.map(titleKey));
  const back = kept.songs.filter(({ title }) => titles.has(titleKey(title)));
  const newest = Math.max(...kept.songs.map(({ songNo }) => Number(songNo)));
  const wanted = new Set([...gone, ...back.map(({ songNo }) => songNo)].map(Number));
  // Past the newest number kept, a page may hold songs that were on the first page meanwhile.
  return answerOf(
    await readWikiwikiSongs(site, kept.songs, (songNo) => wanted.has(songNo) || songNo > newest),
  );
}
