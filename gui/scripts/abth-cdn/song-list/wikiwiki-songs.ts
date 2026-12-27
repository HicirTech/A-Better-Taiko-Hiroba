import { type Genre, isSongNo } from "@abth/core";
import { type HTMLElement, parse } from "node-html-parser";
import type { PoliteSite } from "./polite-site";

export const WIKIWIKI_ORIGIN = "https://wikiwiki.jp";
const TABLE_PAGE = "収録曲/song_no";
const SONG_PAGES = "収録曲/おに/";
const COLUMNS = 7;
// Far more than the wiki needs for its table, and still a limit.
const MAX_RANGE_PAGES = 12;

const GENRE_OF_WORD: Readonly<Record<string, Genre>> = {
  ポップス: 1,
  "J-POP": 1,
  アニメ: 2,
  キッズ: 3,
  どうよう: 3,
  ボカロ: 4,
  ゲーミュ: 5,
  ナムオリ: 6,
  バラエティ: 7,
  クラシック: 8,
};

/** A row of the wiki's table: the song that holds a number now. */
export interface WikiwikiSong {
  readonly songNo: string;
  readonly title: string;
  /** The wiki's page of the song, whose name tells same-titled songs apart. */
  readonly page: string | null;
  readonly genres: readonly Genre[];
  readonly note: string;
}

const textOf = (cell: HTMLElement | undefined): string =>
  (cell?.text ?? "").replace(/\s+/g, " ").trim();

/** A table's rows with each cell that spans rows repeated in every row it spans. */
function gridOf(table: HTMLElement): HTMLElement[][] {
  const spanning = new Map<number, { cell: HTMLElement; rows: number }>();
  return table.querySelectorAll("tr").map((row) => {
    const own = row.querySelectorAll("td");
    const cells: HTMLElement[] = [];
    for (let column = 0; column < COLUMNS; column++) {
      const above = spanning.get(column);
      if (above !== undefined && above.rows > 0) {
        cells.push(above.cell);
        above.rows -= 1;
        continue;
      }
      const cell = own.shift();
      if (cell === undefined) {
        break;
      }
      cells.push(cell);
      spanning.set(column, { cell, rows: Number(cell.getAttribute("rowspan") ?? 1) - 1 });
    }
    return cells;
  });
}

function songOf(cells: readonly HTMLElement[]): WikiwikiSong | null {
  const [number, title, ...rest] = cells;
  const songNo = textOf(number);
  if (cells.length < COLUMNS || !isSongNo(songNo)) {
    return null;
  }
  // The "?" after a page not written yet is a link, not part of the title.
  title?.querySelector(".noexists a")?.remove();
  const link = title?.querySelector("a")?.getAttribute("title");
  const genres = rest
    .slice(0, 3)
    .map((cell) => GENRE_OF_WORD[textOf(cell)])
    .filter((genre) => genre !== undefined);
  return {
    songNo,
    title: textOf(title),
    page: link?.startsWith(SONG_PAGES) ? link.slice(SONG_PAGES.length) : null,
    genres: [...new Set(genres)],
    note: textOf(rest[4]),
  };
}

/** The songs of one of the table's pages; a number two songs held goes to the later one. */
export function parseSongNoPage(html: string): readonly WikiwikiSong[] {
  const songs = new Map<string, WikiwikiSong>();
  for (const table of parse(html.replace(/<br[^>]*>/gi, " ")).querySelectorAll("table")) {
    for (const cells of gridOf(table)) {
      const song = songOf(cells);
      if (song !== null && !songs.has(song.songNo)) {
        songs.set(song.songNo, song);
      }
    }
  }
  return [...songs.values()];
}

/** The pages that hold the table's older numbers, as its first page links them. */
export function rangePagesOf(html: string): readonly string[] {
  const pages = parse(html)
    .querySelectorAll("a")
    .map((link) => link.getAttribute("title") ?? "")
    .filter((title) => title.startsWith(`${TABLE_PAGE}/`));
  return [...new Set(pages)].slice(0, MAX_RANGE_PAGES);
}

const addressOf = (page: string): string => `${WIKIWIKI_ORIGIN}/taiko-fumen/${encodeURI(page)}`;

/** The numbers a page such as `収録曲/song_no/1～500` holds. */
function rangeOf(page: string): readonly [from: number, to: number] {
  const [from = 0, to = 0] = (/(\d+)～(\d+)$/.exec(page) ?? []).slice(1).map(Number);
  return [from, to];
}

/** The table read anew over the rows `kept`: its first page, then each page `wanted` names. */
export async function readWikiwikiSongs(
  site: PoliteSite,
  kept: readonly WikiwikiSong[],
  wanted: (songNo: number) => boolean,
): Promise<readonly WikiwikiSong[]> {
  const first = await site.read(addressOf(TABLE_PAGE));
  const songs = new Map(kept.map((song) => [song.songNo, song]));
  const ranged = new Set<string>();
  for (const page of rangePagesOf(first)) {
    const [from, to] = rangeOf(page);
    const numbers = Array.from({ length: Math.max(0, to - from + 1) }, (_, at) => from + at);
    for (const number of numbers) {
      ranged.add(String(number));
    }
    if (!numbers.some(wanted)) {
      continue;
    }
    for (const song of parseSongNoPage(await site.read(addressOf(page)))) {
      songs.set(song.songNo, song);
    }
  }
  // The first page lists some older numbers again, as unconfirmed: their own page is right.
  for (const song of parseSongNoPage(first)) {
    if (!ranged.has(song.songNo) || !songs.has(song.songNo)) {
      songs.set(song.songNo, song);
    }
  }
  return [...songs.values()].sort((one, other) => Number(one.songNo) - Number(other.songNo));
}

/** What the table calls a song that is not announced yet. */
const UNANNOUNCED = "非公開";

export const isAnnounced = ({ title }: WikiwikiSong): boolean =>
  title !== "" && title !== UNANNOUNCED;

/** What the page's name adds in brackets to the song's title, or null for nothing. */
export function versionOf({ title, page }: WikiwikiSong): string | null {
  const added = /^(.*\S)\s*\(([^()]+)\)$/.exec(page ?? "");
  return added !== null && added[1] === title ? (added[2] ?? null) : null;
}

const EVENT_ONLY = /挑戦！闇のドンチャレ用$/;

/** Whether the number belongs to an event's own copy of a song, which no song list shows. */
export const isEventOnly = (note: string): boolean => EVENT_ONLY.test(note);

const LEFT = /～(\d+)\/(\d+)\/(\d+)\s*サヨナラ曲$/;

/** Whether the table's note says the song has left the game by `now`. */
export function hasLeft(note: string, now: Date): boolean {
  const day = LEFT.exec(note);
  if (day === null) {
    return false;
  }
  const [year, month, date] = day.slice(1).map(Number);
  return Date.UTC(2000 + (year ?? 0), (month ?? 1) - 1, date) <= now.getTime();
}
