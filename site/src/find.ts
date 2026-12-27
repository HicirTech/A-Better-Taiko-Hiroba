import { fold, type Marked, type SearchResult, searchSongs } from "@abth/core";
import { guideAddress, guidesOf } from "./guides";
import type { SiteSong } from "./song-list";
import type { Site } from "./words";

const MOST_GUIDES = 6;
const MOST_SONGS = 12;

/** A part of a guide whose heading or words hold what was asked. */
export interface FoundGuide {
  readonly address: string;
  readonly title: string;
  readonly words: Marked;
}

export interface FoundSong extends Omit<SearchResult, "song"> {
  readonly song: SiteSong;
}

const AROUND = 14;

/** The words around the first match, the match marked. */
function excerpt(text: string, at: number, length: number): Marked {
  const from = Math.max(0, at - AROUND);
  const to = Math.min(text.length, at + length + AROUND * 2);
  const lead = from > 0 ? "…" : "";
  const start = at - from + lead.length;
  return {
    text: `${lead}${text.slice(from, to)}${to < text.length ? "…" : ""}`,
    bold: [[start, start + length]],
  };
}

/** What of the guides holds `query`: pages named so first, then parts named so, then mentions. */
export function findGuides(site: Site, query: string): readonly FoundGuide[] {
  const wanted = fold(query).trim();
  if (wanted === "") {
    return [];
  }
  const pages: FoundGuide[] = [];
  const named: FoundGuide[] = [];
  const mentioned: FoundGuide[] = [];
  for (const guide of guidesOf(site)) {
    if (fold(guide.title).includes(wanted)) {
      const words = { text: guide.lead, bold: [] };
      pages.push({ address: guideAddress(guide.id), title: guide.title, words });
    }
    for (const { id, title, words = [], steps = [], phone, computer } of guide.sections) {
      const texts = [...words, ...steps, phone ?? "", computer ?? ""];
      const found = texts.find((text) => fold(text).includes(wanted));
      const inTitle = fold(title).includes(wanted);
      if (found === undefined && !inTitle) {
        continue;
      }
      const excerpted =
        found === undefined
          ? { text: texts[0] ?? "", bold: [] }
          : excerpt(found, fold(found).indexOf(wanted), wanted.length);
      const part = {
        address: guideAddress(guide.id, id),
        title: `${guide.title} · ${title}`,
        words: excerpted,
      };
      (inTitle ? named : mentioned).push(part);
    }
  }
  return [...pages, ...named, ...mentioned].slice(0, MOST_GUIDES);
}

/** The songs with `query` in a name, those still in the game first. */
export function findSongs(
  { locale }: Site,
  songs: readonly SiteSong[],
  query: string,
): readonly FoundSong[] {
  const bySongNo = new Map(songs.map((song) => [song.songNo, song]));
  const found = searchSongs(songs, query, locale).flatMap(({ song: { songNo }, shown, other }) => {
    const song = bySongNo.get(songNo);
    return song === undefined ? [] : [{ song, shown, other }];
  });
  return [
    ...found.filter(({ song }) => !song.left),
    ...found.filter(({ song }) => song.left),
  ].slice(0, MOST_SONGS);
}
