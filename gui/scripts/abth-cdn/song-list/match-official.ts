import { DIFFICULTIES, fold, titleKey } from "@abth/core";
import type { Levels, OfficialSong } from "./official-songs";

/** A song the official list could mean, with what the numbered sources know of it. */
export interface NumberedTitles {
  readonly songNo: string;
  readonly titles: readonly string[];
  readonly genres: readonly number[];
  readonly levels: Levels | null;
  /** What tells it from the songs that share its title, such as its singer. */
  readonly version: string | null;
}

export interface OfficialMatches {
  readonly bySongNo: ReadonlyMap<string, OfficialSong>;
  /** The titles no single song number answers to. */
  readonly unmatched: readonly string[];
}

/** A title by its letters and digits alone, as the sites differ in kana, accents and punctuation. */
export const bareKey = (title: string): string =>
  fold(
    titleKey(title)
      .normalize("NFKD")
      .replace(/([a-z])\p{M}+/gu, "$1")
      .normalize("NFKC"),
  ).replace(/[^\p{L}\p{N}]/gu, "");

const sameLevels = (one: Levels, other: Levels | null): boolean =>
  DIFFICULTIES.every((each) => one[each] === other?.[each]);

function indexOf(
  songs: readonly NumberedTitles[],
  keyOf: (title: string) => string,
): ReadonlyMap<string, readonly NumberedTitles[]> {
  const index = new Map<string, NumberedTitles[]>();
  for (const song of songs) {
    for (const key of new Set(song.titles.map(keyOf))) {
      index.set(key, [...(index.get(key) ?? []), song]);
    }
  }
  return index;
}

/** The songs that pass, or all of them when none does. */
const narrowed = (
  songs: readonly NumberedTitles[],
  passes: (song: NumberedTitles) => boolean,
): readonly NumberedTitles[] => {
  const passing = songs.filter(passes);
  return passing.length > 0 ? passing : songs;
};

/** The one song that fits; same-titled ones are told apart by genre, singer and star levels. */
function onlyOne(found: readonly NumberedTitles[], official: OfficialSong): string | null {
  const ofGenre = narrowed(found, ({ genres }) =>
    official.genres.some((genre) => genres.includes(genre)),
  );
  const sung = ofGenre.filter(({ version }) => version && official.subtitle.includes(version));
  const ofVersion = sung.length > 0 ? sung : narrowed(ofGenre, ({ version }) => version === null);
  const ofLevels = narrowed(ofVersion, ({ levels }) => sameLevels(official.levels, levels));
  const [only, ...others] = ofLevels;
  return only !== undefined && others.length === 0 ? only.songNo : null;
}

/** Ties the official list, which has no numbers, to song numbers; a doubtful song stays untied. */
export function matchOfficial(
  official: readonly OfficialSong[],
  songs: readonly NumberedTitles[],
): OfficialMatches {
  const byTitle = indexOf(songs, titleKey);
  const byLetters = indexOf(songs, bareKey);
  const claims = new Map<string, OfficialSong[]>();
  const unmatched: string[] = [];
  for (const song of official) {
    const key = titleKey(song.title);
    const bare = bareKey(song.title);
    const found = byTitle.get(key) ?? (bare === "" ? undefined : byLetters.get(bare));
    const songNo = onlyOne(found ?? [], song);
    if (songNo === null) {
      unmatched.push(song.title);
    } else {
      claims.set(songNo, [...(claims.get(songNo) ?? []), song]);
    }
  }
  const bySongNo = new Map<string, OfficialSong>();
  for (const [songNo, [first, ...others]] of claims) {
    if (first !== undefined && others.length === 0) {
      bySongNo.set(songNo, first);
    } else {
      unmatched.push(...[first, ...others].flatMap((song) => (song ? [song.title] : [])));
    }
  }
  return { bySongNo, unmatched };
}
