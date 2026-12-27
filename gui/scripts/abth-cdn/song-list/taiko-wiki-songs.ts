import { type CatalogueSong, parseWikiSongs } from "@abth/core";
import { SONG_CATALOGUE_URL } from "../../../src/shared/song-catalogue/catalogue-links";
import type { KeptSource } from "./kept-sources";
import type { PoliteSite } from "./polite-site";
import type { SourceRead } from "./update-sources";

export const TAIKO_WIKI_ORIGIN = new URL(SONG_CATALOGUE_URL).origin;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Raised when what is kept of a song changes, so every song is read again once. */
const KEPT_SHAPE = "2";
/** Whose pictures ABTH CDN borrows for the charts ESE lacks. */
export const WIKIWIKI_PICTURES_ORIGIN = "https://cdn.wikiwiki.jp";
export const TAIKO_WIKI_PICTURES_ORIGIN = "https://file.taiko.wiki";
const PICTURE_ORIGINS = [WIKIWIKI_PICTURES_ORIGIN, TAIKO_WIKI_PICTURES_ORIGIN];

const isBorrowable = (address: string): boolean =>
  URL.canParse(address) && PICTURE_ORIGINS.includes(new URL(address).origin);

const withBorrowablePictures = (song: CatalogueSong): CatalogueSong => {
  const { easy, normal, hard, oni, ura } = song.charts;
  const bare = (chart: typeof easy) =>
    chart && { ...chart, images: chart.images.filter(isBorrowable) };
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

export const isCurrentTaikoWiki = ({ version }: KeptSource<"taikoWiki">): boolean =>
  version === KEPT_SHAPE;

/** taiko.wiki's songs: all at first, then those changed, over the ones kept. */
export async function readTaikoWikiSongs(
  site: PoliteSite,
  kept: KeptSource<"taikoWiki"> | undefined,
): Promise<SourceRead<"taikoWiki">> {
  const address = new URL(SONG_CATALOGUE_URL);
  if (kept !== undefined && isCurrentTaikoWiki(kept)) {
    // A day back from the last read, so a song changed while it was on its way is read again.
    address.searchParams.set("after", String(Date.parse(kept.readAt) - DAY_MS));
  }
  const answer = parseWikiSongs(await site.read(address.href));
  if (!answer.ok) {
    throw new Error("taiko.wiki's answer does not read as a song list");
  }
  const songs = new Map((kept?.songs ?? []).map((song) => [song.songNo, song]));
  for (const song of answer.value.songs) {
    songs.set(song.songNo, withBorrowablePictures(song));
  }
  // A song taiko.wiki deletes stays: its names are the last there are.
  return {
    songs: [...songs.values()].sort((one, other) => Number(one.songNo) - Number(other.songNo)),
    version: KEPT_SHAPE,
  };
}
