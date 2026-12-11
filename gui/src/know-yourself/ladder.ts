import { CLEAR_SEGMENTS, RANK_SEGMENTS, type RankSegment } from "../profile/segments";
import type { ChartGroup } from "./groups";
import { isCleared, isTried, type KnownChart } from "./known-charts";

/** The tried charts a star level needs before it can be the wall. */
const WALL_MIN_TRIED = 5;

/** How many charts sit in each of `CLEAR_SEGMENTS`, in its order. */
export const clearCounts = (charts: readonly KnownChart[]): number[] =>
  CLEAR_SEGMENTS.map((crown) => charts.filter((chart) => chart.crown === crown).length);

/** How many tried charts sit in each of `RANK_SEGMENTS`, in its order. */
export const rankCounts = (charts: readonly KnownChart[]): number[] =>
  RANK_SEGMENTS.map(
    (rank) =>
      charts.filter((chart) => isTried(chart) && (chart.scoreRank ?? "none") === rank).length,
  );

/** The lowest star level with enough tried charts where fewer than half of them are cleared. */
export function wallOf(groups: readonly ChartGroup[]): number | null {
  for (const { key, charts } of groups) {
    if (key.kind !== "stars") {
      continue;
    }
    const tried = charts.filter(isTried).length;
    if (tried >= WALL_MIN_TRIED && 2 * charts.filter(isCleared).length < tried) {
      return key.stars;
    }
  }
  return null;
}

/** The rank at least half the tried charts reach: the upper middle of their ranks, worst first. */
export function middleRank(charts: readonly KnownChart[]): RankSegment | null {
  const places = charts
    .filter(isTried)
    .map((chart) => RANK_SEGMENTS.indexOf(chart.scoreRank ?? "none"))
    .sort((left, right) => left - right);
  const middle = places[Math.floor(places.length / 2)];
  return middle === undefined ? null : (RANK_SEGMENTS[middle] ?? null);
}
