import { DIFFICULTIES, type Difficulty, type SongBpm } from "@abth/core";
import type { ShownDifficulty } from "../shared/song-catalogue/shown-difficulty";

/** "154", "120–240", or "≈168" for a tempo that wobbles: the numbers as taiko.wiki gives them. */
export function bpmText({ min, max, wobbles }: SongBpm): string {
  const range = min === max ? `${min}` : `${min}–${max}`;
  return wobbles ? `≈${range}` : range;
}

/** A chart the details offer, with its star level where the song list has one. */
export interface OfferedChart {
  readonly difficulty: Difficulty;
  readonly stars: number | null;
}

/** The charts the details offer, easiest first: the song list's, and any played chart it lacks. */
export function offeredCharts(
  levels: Readonly<Record<Difficulty, number | null>> | null,
  played: readonly Difficulty[],
): readonly OfferedChart[] {
  return DIFFICULTIES.flatMap((difficulty) => {
    const stars = levels?.[difficulty] ?? null;
    return stars !== null || played.includes(difficulty) ? [{ difficulty, stars }] : [];
  });
}

/** The chart details open on: one asked for, else the shown difficulty's; Extreme's inner first. */
export function openingChart(
  offered: readonly Difficulty[],
  shown: ShownDifficulty,
  asked: Difficulty | null = null,
): Difficulty | null {
  if (asked !== null && offered.includes(asked)) {
    return asked;
  }

  if (shown === "oni" && offered.includes("ura")) {
    return "ura";
  }

  if (offered.includes(shown)) {
    return shown;
  }

  return [...DIFFICULTIES].reverse().find((difficulty) => offered.includes(difficulty)) ?? null;
}
