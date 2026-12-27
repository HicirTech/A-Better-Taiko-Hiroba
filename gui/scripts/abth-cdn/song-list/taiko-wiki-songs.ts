import { type CatalogueSong, parseWikiSongs } from "@abth/core";
import { SONG_CATALOGUE_URL } from "../../../src/shared/song-catalogue/catalogue-links";
import type { KeptSource } from "./kept-sources";
import type { PoliteSite } from "./polite-site";

export const TAIKO_WIKI_ORIGIN = new URL(SONG_CATALOGUE_URL).origin;
const DAY_MS = 24 * 60 * 60 * 1000;

const withoutPictures = (song: CatalogueSong): CatalogueSong => {
  const { easy, normal, hard, oni, ura } = song.charts;
  const bare = (chart: typeof easy) => chart && { ...chart, images: [] };
  return {
    ...song,
    charts: {
      easy: bare(easy),
      normal: bare(normal),
      hard: bare(hard),
      oni: bare(oni),
      ura: bare(ura),
    },
  };
};

/** taiko.wiki's songs: all at first, then those changed, over the ones kept. */
export async function readTaikoWikiSongs(
  site: PoliteSite,
  kept: KeptSource<"taikoWiki"> | undefined,
): Promise<readonly CatalogueSong[]> {
  const address = new URL(SONG_CATALOGUE_URL);
  if (kept !== undefined) {
    // A day back from the last read, so a song changed while it was on its way is read again.
    address.searchParams.set("after", String(Date.parse(kept.readAt) - DAY_MS));
  }
  const answer = parseWikiSongs(await site.read(address.href));
  if (!answer.ok) {
    throw new Error("taiko.wiki's answer does not read as a song list");
  }
  const songs = new Map((kept?.songs ?? []).map((song) => [song.songNo, song]));
  for (const song of answer.value.songs) {
    songs.set(song.songNo, withoutPictures(song));
  }
  // A song taiko.wiki deletes stays: its names are the last there are.
  return [...songs.values()].sort((one, other) => Number(one.songNo) - Number(other.songNo));
}
