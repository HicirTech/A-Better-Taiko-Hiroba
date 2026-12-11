import {
  type CatalogueSong,
  CROWN_ORDER,
  type CrownState,
  type Difficulty,
  type Level,
  type ScoreRank,
  type SongBpm,
} from "@abth/core";
import type { ChartHits, ListedChartsView } from "../shared/session-port";
import { LEVEL_DIFFICULTY } from "../shared/song-catalogue/genre-look";
import { type ShownDifficulty, shownFor } from "../shared/song-catalogue/shown-difficulty";

/** A chart the lists name, with what taiko.wiki's song list says of it. */
export interface KnownChart {
  readonly songNo: string;
  readonly level: Level;
  readonly difficulty: Difficulty;
  readonly crown: CrownState;
  readonly scoreRank: ScoreRank | null;
  readonly hits: ChartHits | null;
  /** None where taiko.wiki has no star level for the chart. */
  readonly stars: number | null;
  readonly hitsPerSecond: number | null;
  readonly bpm: SongBpm | null;
  /** Hiroba took the song off its lists: the chart is shown as last read, never opened. */
  readonly removed: boolean;
}

// Hiroba marks a double-play song only in its title: such songs count for neither shares nor sets.
const isDoublePlay = (title: string): boolean => title.startsWith("【双打】");

/** The charts of the lists, but those of double-play songs, joined to taiko.wiki by song number. */
export function knownCharts(
  listed: ListedChartsView,
  songs: ReadonlyMap<string, CatalogueSong>,
): readonly KnownChart[] {
  const doubles = new Set(
    listed.songs.filter(({ title }) => isDoublePlay(title)).map(({ songNo }) => songNo),
  );
  return listed.charts.flatMap((chart): KnownChart[] => {
    const { songNo, level, crown, scoreRank, hits, removed } = chart;
    if (doubles.has(songNo)) {
      return [];
    }
    const difficulty = LEVEL_DIFFICULTY[level];
    const song = songs.get(songNo);
    const facts = song?.charts[difficulty] ?? null;
    const notes = facts?.maxCombo ?? null;
    const seconds = facts?.playTime ?? null;
    return [
      {
        songNo,
        level,
        difficulty,
        crown,
        scoreRank,
        hits,
        stars: song?.levels[difficulty] ?? null,
        hitsPerSecond: notes === null || seconds === null || seconds <= 0 ? null : notes / seconds,
        bpm: song?.bpm ?? null,
        removed,
      },
    ];
  });
}

/** The charts of a difficulty as Settings name it: Extreme holds the Oni and the Ura charts. */
export const shownAt = (charts: readonly KnownChart[], shown: ShownDifficulty) =>
  charts.filter(({ difficulty }) => shownFor(difficulty) === shown);

/** The panel's number on Hiroba's score panel image; five, Extreme with inner, is its default. */
const PANEL_EXTREME_WITH_INNER = 5;

/** The kept charts Hiroba's score panel counts, by the number on its image: the levels it names. */
export const panelCharts = (
  listed: ListedChartsView,
  songs: ReadonlyMap<string, CatalogueSong>,
  countLevel: number,
) =>
  knownCharts(listed, songs).filter(({ level }) =>
    countLevel >= 1 && countLevel < PANEL_EXTREME_WITH_INNER
      ? level === countLevel
      : level === 4 || level === 5,
  );

export const isTried = ({ crown }: KnownChart): boolean => crown !== "none";

export const isCleared = ({ crown }: KnownChart): boolean =>
  CROWN_ORDER[crown] >= CROWN_ORDER.silver;

/** Hiroba still lists the chart's song, so it can be played and read. */
export const isListed = ({ removed }: KnownChart): boolean => !removed;
