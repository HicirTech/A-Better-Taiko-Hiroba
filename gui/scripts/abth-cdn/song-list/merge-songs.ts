import {
  type CatalogueSong,
  type ChartFacts,
  DIFFICULTIES,
  type Difficulty,
  type Genre,
  type SongBpm,
} from "@abth/core";
import type { EseSong } from "./ese-songs";
import { matchOfficial, type OfficialMatches } from "./match-official";
import type { Levels, OfficialSong } from "./official-songs";
import type { ChinaSong } from "./ourtaiko-songs";
import { type DoubtfulChart, type OpenSong, tieCharts } from "./tie-charts";
import { hasLeft, isAnnounced, isEventOnly, versionOf, type WikiwikiSong } from "./wikiwiki-songs";

/** What every source last gave, by the name the published list calls it. */
export interface SourceSongs {
  readonly wikiwiki: readonly WikiwikiSong[];
  readonly official: readonly OfficialSong[];
  readonly ourtaiko: readonly ChinaSong[];
  readonly ese: readonly EseSong[];
  readonly taikoWiki: readonly CatalogueSong[];
}

export type SourceId = keyof SourceSongs;

/** A chart's facts; null where no source gives one. */
export type ListedChart = {
  readonly [Fact in keyof Omit<ChartFacts, "images">]: ChartFacts[Fact] | null;
} & {
  /** Another site's picture of a chart ESE lacks, which ABTH CDN borrows until ESE has it. */
  readonly pictureFrom?: string;
};

/** Which source each of a song's facts came from; a fact nothing gives is absent. */
interface Origins {
  readonly titleEn?: SourceId;
  readonly titleZh?: SourceId;
  readonly genres?: SourceId;
  readonly artists?: SourceId;
  readonly bpm?: SourceId;
  readonly levels?: SourceId;
  readonly charts?: Readonly<Partial<Record<Difficulty, SourceId>>>;
}

/** A song of the published list: the app's own shape of one. */
export interface ListedSong extends Omit<CatalogueSong, "charts"> {
  readonly charts: Readonly<Record<Difficulty, ListedChart | null>>;
  /** Whether the song is gone from the game. */
  readonly left: boolean;
  readonly from: Origins;
}

/** A star level or a max combo the sources give differently. */
export interface Disagreement {
  readonly songNo: string;
  readonly difficulty: Difficulty;
  readonly fact: "level" | "maxCombo";
  readonly said: Readonly<Partial<Record<SourceId, number>>>;
}

export interface MergedSongs {
  readonly songs: readonly ListedSong[];
  readonly unmatchedOfficial: readonly string[];
  readonly disagreements: readonly Disagreement[];
  /** ESE's file for each song number that has one. */
  readonly chartFiles: Readonly<Record<string, string>>;
  readonly doubtfulCharts: readonly DoubtfulChart[];
}

interface SongFacts {
  readonly row: WikiwikiSong;
  readonly official: OfficialSong | undefined;
  readonly china: ChinaSong | undefined;
  readonly ese: EseSong | undefined;
  readonly wiki: CatalogueSong | undefined;
}

type Offer<Value> = readonly [SourceId, Value | null | undefined];

/** The first source that gives a value, with its name. */
function firstOf<Value>(
  ...offers: readonly Offer<Value>[]
): { readonly value: Value; readonly source: SourceId } | null {
  for (const [source, value] of offers) {
    if (value !== null && value !== undefined) {
      return { value, source };
    }
  }
  return null;
}

const givenLevels = (levels: Levels | undefined): Levels | null =>
  levels !== undefined && DIFFICULTIES.some((each) => levels[each] !== null) ? levels : null;

/** A name in another language, or null for none or one that only repeats the title. */
const otherName = (name: string | null | undefined, title: string): string | null =>
  name === undefined || name === "" || name === title ? null : name;

const oneArtist = (subtitle: string | null | undefined): readonly string[] | null =>
  subtitle ? [subtitle] : null;

/**
 * Pictures a person has looked at and found to be of the single-player chart. Where ESE has a chart
 * for two players alone, another site's picture mostly shows that one, which never stands in.
 */
const SINGLE_PLAYER_PICTURES: readonly string[] = [
  "https://file.taiko.wiki/img/107786d5-68af-4bb5-a860-c2bc66a72239",
];

/** The picture to borrow for a chart ESE lacks, or undefined for none or one of a two-player chart. */
function borrowedFrom(difficulty: Difficulty, { ese, wiki }: SongFacts): string | undefined {
  const [picture] = wiki?.charts[difficulty]?.images ?? [];
  const isDoubtful = ese?.twoPlayerOnly.includes(difficulty) ?? false;
  return picture !== undefined && isDoubtful && !SINGLE_PLAYER_PICTURES.includes(picture)
    ? undefined
    : picture;
}

const NO_CHARTS = { easy: null, normal: null, hard: null, oni: null, ura: null } as const;
const NO_LEVELS: Levels = NO_CHARTS;

function chartOf(
  difficulty: Difficulty,
  { ese, wiki }: SongFacts,
): { readonly value: ListedChart; readonly source: SourceId } | null {
  return firstOf<ListedChart>(
    ["ese", ese?.charts[difficulty]],
    ["taikoWiki", wiki?.charts[difficulty]],
  );
}

function bpmOf({ ese, wiki }: SongFacts): { value: SongBpm; source: SourceId } | null {
  const range = firstOf<Pick<SongBpm, "min" | "max">>(["ese", ese?.bpm], ["taikoWiki", wiki?.bpm]);
  return (
    range && {
      value: {
        min: range.value.min,
        max: range.value.max,
        wobbles: wiki?.bpm?.wobbles ?? false,
      },
      source: range.source,
    }
  );
}

function listedSong(facts: SongFacts, now: Date): ListedSong {
  const { row, official, china, ese, wiki } = facts;
  const { songNo, title } = row;
  const titleEn = firstOf<string>(["taikoWiki", otherName(wiki?.titleEn, title)]);
  const titleZh = firstOf<string>(
    ["ourtaiko", otherName(china?.titleZh, title)],
    ["taikoWiki", otherName(wiki?.titleZh, title)],
    ["ese", otherName(ese?.titleZh, title)],
  );
  const artists = firstOf<readonly string[]>(
    ["taikoWiki", wiki !== undefined && wiki.artists.length > 0 ? wiki.artists : null],
    ["official", oneArtist(official?.subtitle)],
    ["ese", oneArtist(ese?.subtitle)],
  );
  // The official pages file a song as Hiroba does; the wiki's table misses some of its genres.
  const genres = firstOf<readonly Genre[]>(
    ["official", official?.genres],
    ["wikiwiki", row.genres.length > 0 ? row.genres : null],
  );
  const bpm = bpmOf(facts);
  const levels = firstOf<Levels>(
    ["official", givenLevels(official?.levels)],
    ["ese", givenLevels(ese?.levels)],
    ["taikoWiki", givenLevels(wiki?.levels)],
  );

  const charts: Record<Difficulty, ListedChart | null> = { ...NO_CHARTS };
  const chartSources: Partial<Record<Difficulty, SourceId>> = {};
  for (const difficulty of DIFFICULTIES) {
    if (levels === null || levels.value[difficulty] === null) {
      continue;
    }
    const chart = chartOf(difficulty, facts);
    const pictureFrom = borrowedFrom(difficulty, facts);
    charts[difficulty] = {
      maxCombo: chart?.value.maxCombo ?? null,
      playTime: chart?.value.playTime ?? null,
      branched: chart?.value.branched ?? null,
      ...(chart?.source !== "ese" && pictureFrom !== undefined && { pictureFrom }),
    };
    if (chart !== null) {
      chartSources[difficulty] = chart.source;
    }
  }

  return {
    songNo,
    title,
    titleEn: titleEn?.value ?? null,
    titleZh: titleZh?.value ?? null,
    romaji: otherName(wiki?.romaji, title),
    artists: artists?.value ?? [],
    genres: genres?.value ?? [],
    levels: levels?.value ?? NO_LEVELS,
    bpm: bpm?.value ?? null,
    charts,
    left: official === undefined && hasLeft(row.note, now),
    from: {
      ...(titleEn && { titleEn: titleEn.source }),
      ...(titleZh && { titleZh: titleZh.source }),
      ...(artists && { artists: artists.source }),
      ...(genres && { genres: genres.source }),
      ...(bpm && { bpm: bpm.source }),
      ...(levels && { levels: levels.source }),
      ...(Object.keys(chartSources).length > 0 && { charts: chartSources }),
    },
  };
}

function disagreementsOf({ row, official, ese, wiki }: SongFacts): readonly Disagreement[] {
  const differing = (
    difficulty: Difficulty,
    fact: Disagreement["fact"],
    ...offers: readonly Offer<number>[]
  ): Disagreement[] => {
    const said = offers.filter((offer) => offer[1] !== null && offer[1] !== undefined);
    return new Set(said.map(([, value]) => value)).size > 1
      ? [{ songNo: row.songNo, difficulty, fact, said: Object.fromEntries(said) }]
      : [];
  };
  return DIFFICULTIES.flatMap((difficulty) => [
    ...differing(
      difficulty,
      "level",
      ["official", official?.levels[difficulty]],
      ["ese", ese?.levels[difficulty]],
      ["taikoWiki", wiki?.levels[difficulty]],
    ),
    ...differing(
      difficulty,
      "maxCombo",
      ["ese", ese?.charts[difficulty]?.maxCombo],
      ["taikoWiki", wiki?.charts[difficulty]?.maxCombo],
    ),
  ]);
}

const byNumber = <Song extends { readonly songNo: string | null }>(songs: readonly Song[]) =>
  new Map(songs.flatMap((song) => (song.songNo === null ? [] : [[song.songNo, song] as const])));

const isShown = ({ note }: WikiwikiSong, now: Date): boolean =>
  !hasLeft(note, now) && !isEventOnly(note);

/** The table's songs, with those taiko.wiki alone numbers so far. */
function numberedRows({ wikiwiki, taikoWiki }: SourceSongs): readonly WikiwikiSong[] {
  const announced = wikiwiki.filter(isAnnounced);
  const known = new Set(announced.map(({ songNo }) => songNo));
  const added = taikoWiki
    .filter(({ songNo }) => !known.has(songNo))
    .map(({ songNo, title, genres }) => ({ songNo, title, page: null, genres, note: "" }));
  return [...announced, ...added].sort((one, other) => Number(one.songNo) - Number(other.songNo));
}

/** The official list tied to those of `rows` that a song list could show now. */
export function tieOfficial(
  rows: readonly WikiwikiSong[],
  { official, ourtaiko, ese, taikoWiki }: Omit<SourceSongs, "wikiwiki">,
  now: Date,
): OfficialMatches {
  const china = byNumber(ourtaiko);
  const charts = byNumber(ese);
  const wiki = byNumber(taikoWiki);
  return matchOfficial(
    official,
    rows
      .filter((row) => isShown(row, now))
      .map((row) => {
        const { songNo, title, genres } = row;
        return {
          songNo,
          titles: [title, wiki.get(songNo)?.title ?? title, china.get(songNo)?.title ?? title],
          genres,
          levels: givenLevels(charts.get(songNo)?.levels) ?? wiki.get(songNo)?.levels ?? null,
          version: versionOf(row),
        };
      }),
  );
}

/** A song ESE's files are looked through for, or null for one that could not be told by them. */
function openSong({ row, official, china, ese, wiki }: SongFacts, now: Date): OpenSong | null {
  const levels = givenLevels(official?.levels) ?? givenLevels(wiki?.levels);
  if ((ese !== undefined && ese.path !== null) || levels === null || !isShown(row, now)) {
    return null;
  }
  const maxCombos: Partial<Record<Difficulty, number>> = {};
  for (const difficulty of DIFFICULTIES) {
    const known = wiki?.charts[difficulty]?.maxCombo;
    if (known != null) {
      maxCombos[difficulty] = known;
    }
  }
  const titles = [row.title, official?.title, wiki?.title, china?.title];
  return {
    songNo: row.songNo,
    titles: titles.filter((title) => title !== undefined),
    levels,
    maxCombos,
  };
}

/** One list of every numbered song, each fact from the first source that gives it. */
export function mergeSongs(sources: SourceSongs, now: Date): MergedSongs {
  const china = byNumber(sources.ourtaiko);
  const ese = byNumber(sources.ese);
  const wiki = byNumber(sources.taikoWiki);
  const rows = numberedRows(sources);
  const { bySongNo, unmatched } = tieOfficial(rows, sources, now);
  const mapped = rows.map(
    (row): SongFacts => ({
      row,
      official: bySongNo.get(row.songNo),
      china: china.get(row.songNo),
      ese: ese.get(row.songNo),
      wiki: wiki.get(row.songNo),
    }),
  );
  const tied = tieCharts(
    mapped.flatMap((each) => openSong(each, now) ?? []),
    sources.ese.filter(({ songNo }) => songNo === null),
  );
  const tiedByNumber = byNumber(tied.songs);
  const facts = mapped.map((each) => ({
    ...each,
    ese: tiedByNumber.get(each.row.songNo) ?? each.ese,
  }));
  return {
    songs: facts.map((each) => listedSong(each, now)),
    unmatchedOfficial: unmatched,
    disagreements: facts.flatMap(disagreementsOf),
    chartFiles: Object.fromEntries(
      facts.flatMap(({ row, ese: file }) => (file?.path ? [[row.songNo, file.path]] : [])),
    ),
    doubtfulCharts: tied.doubtful,
  };
}
