import {
  DIFFICULTIES,
  type Difficulty,
  type Genre,
  isWholeNumber,
  MAX_LEVEL,
  MIN_LEVEL,
} from "@abth/core";
import { parse } from "node-html-parser";
import type { PoliteSite } from "./polite-site";

export const OFFICIAL_ORIGIN = "https://taiko.namco-ch.net";
const LIST_ADDRESS = `${OFFICIAL_ORIGIN}/taiko/en/songlist/`;

/** The list's pages, one a genre, by Hiroba's number of the genre. */
const PAGES: readonly (readonly [Genre, string])[] = [
  [1, "pops"],
  [2, "anime"],
  [3, "kids"],
  [4, "vocaloid"],
  [5, "game"],
  [6, "namco"],
  [7, "variety"],
  [8, "classic"],
];

export type Levels = Readonly<Record<Difficulty, number | null>>;

/** A song the game holds now, under every genre that lists it. */
export interface OfficialSong {
  readonly title: string;
  /** The artist, or what the song is from. */
  readonly subtitle: string;
  readonly genres: readonly Genre[];
  readonly levels: Levels;
}

/** A star level, or null for what is none. */
export const levelOf = (value: unknown): number | null =>
  isWholeNumber(value) && value >= MIN_LEVEL && value <= MAX_LEVEL ? value : null;

/** Five star levels in the difficulties' order. */
export const levelsOf = (values: readonly unknown[]): Levels => ({
  easy: levelOf(values[0]),
  normal: levelOf(values[1]),
  hard: levelOf(values[2]),
  oni: levelOf(values[3]),
  ura: levelOf(values[4]),
});

const words = (text: string): string => text.replace(/\s+/g, " ").trim();

/** The songs of one genre's page. */
export function parseOfficialPage(html: string, genre: Genre): readonly OfficialSong[] {
  return parse(html)
    .querySelectorAll("tr")
    .flatMap((row): OfficialSong[] => {
      const name = row.querySelector("th");
      // The first cell marks the songs that ease play for parents; some rows end with a link.
      const cells = row.querySelectorAll("td").slice(1, 1 + DIFFICULTIES.length);
      if (name === null || cells.length < DIFFICULTIES.length) {
        return [];
      }
      const subtitle = words(name.querySelector("p")?.text ?? "");
      name.querySelector("p")?.remove();
      // Marks beside the title: new, or how the song is unlocked.
      for (const mark of name.querySelectorAll("span")) {
        mark.remove();
      }
      const levels = levelsOf(cells.map((cell) => Number.parseInt(cell.text, 10)));
      return [{ title: words(name.text), subtitle, genres: [genre], levels }];
    });
}

const identityOf = ({ title, subtitle, levels }: OfficialSong): string =>
  JSON.stringify([title, subtitle, levels]);

/** Every song of the eight pages, one that several genres list only once. */
export async function readOfficialSongs(site: PoliteSite): Promise<readonly OfficialSong[]> {
  const songs = new Map<string, OfficialSong>();
  for (const [genre, page] of PAGES) {
    const listed = parseOfficialPage(await site.read(`${LIST_ADDRESS}${page}.php`), genre);
    if (listed.length === 0) {
      throw new Error(`the official list's ${page} page holds no song`);
    }
    for (const song of listed) {
      const key = identityOf(song);
      const genres = songs.get(key)?.genres ?? [];
      songs.set(key, { ...song, genres: [...new Set([...genres, genre])] });
    }
  }
  return [...songs.values()];
}
