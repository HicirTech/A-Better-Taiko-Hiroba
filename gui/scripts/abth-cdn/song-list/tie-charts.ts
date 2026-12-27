import { DIFFICULTIES, type Difficulty, titleKey } from "@abth/core";
import type { EseSong } from "./ese-songs";
import { bareKey } from "./match-official";
import type { Levels } from "./official-songs";

/** A song with no chart file yet, with what the other sources say a file of its must match. */
export interface OpenSong {
  readonly songNo: string;
  readonly titles: readonly string[];
  readonly levels: Levels;
  readonly maxCombos: Readonly<Partial<Record<Difficulty, number>>>;
}

/** A song whose title a file has, left untied for `why`. */
export interface DoubtfulChart {
  readonly songNo: string;
  readonly title: string;
  readonly paths: readonly string[];
  readonly why: string;
}

export interface TiedCharts {
  readonly songs: readonly EseSong[];
  readonly doubtful: readonly DoubtfulChart[];
}

const keyOf = (title: string): string => bareKey(title) || titleKey(title);

/** Each of `items` under every key it has, once. */
function indexOf<Item extends { readonly titles: readonly string[] }>(
  items: readonly Item[],
): ReadonlyMap<string, readonly Item[]> {
  const index = new Map<string, Item[]>();
  for (const item of items) {
    for (const key of new Set(item.titles.map(keyOf))) {
      index.set(key, [...(index.get(key) ?? []), item]);
    }
  }
  return index;
}

const underAny = <Item extends { readonly titles: readonly string[] }>(
  index: ReadonlyMap<string, readonly Item[]>,
  { titles }: { readonly titles: readonly string[] },
): readonly Item[] => [...new Set(titles.flatMap((title) => index.get(keyOf(title)) ?? []))];

/** Where the file's charts are not the game's: a star level, or a max combo another source has. */
const differencesOf = ({ levels, maxCombos }: OpenSong, file: EseSong): readonly string[] =>
  DIFFICULTIES.flatMap((each) => {
    const level = file.levels[each];
    const known = maxCombos[each];
    const counted = file.charts[each]?.maxCombo;
    return [
      ...(level === levels[each]
        ? []
        : [`${each} is ★${level ?? "-"}, not ★${levels[each] ?? "-"}`]),
      ...(known === undefined || counted === undefined || counted === known
        ? []
        : [`${each} has ${counted} notes, not ${known}`]),
    ];
  });

/** Ties the files OurTaiko's map leaves out to songs by title; a doubtful one stays untied. */
export function tieCharts(songs: readonly OpenSong[], files: readonly EseSong[]): TiedCharts {
  const filesByTitle = indexOf(files);
  const songsByTitle = indexOf(songs);
  const tied: EseSong[] = [];
  const doubtful: DoubtfulChart[] = [];
  for (const song of songs) {
    const found = underAny(filesByTitle, song);
    const [file, ...otherFiles] = found;
    if (file === undefined) {
      continue;
    }
    const claimants = underAny(songsByTitle, file);
    const why =
      otherFiles.length > 0
        ? ["several files have this title"]
        : claimants.length > 1
          ? ["several songs have this title"]
          : differencesOf(song, file);
    if (why.length === 0) {
      tied.push({ ...file, songNo: song.songNo });
    } else {
      doubtful.push({
        songNo: song.songNo,
        title: song.titles[0] ?? "",
        paths: found.flatMap(({ path }) => path ?? []),
        why: why.join("; "),
      });
    }
  }
  return { songs: tied, doubtful };
}
