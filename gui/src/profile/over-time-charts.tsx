import type { CrownState, DayPoint } from "@abth/core";

import { AreaChart } from "../ui/time-chart";
import { clearSegments, RANK_SEGMENTS, type RankSegment, rankSegments } from "./segments";
import { type LegendParts, type Stack, stackedBands, stackedLegend } from "./stacked-legend";

/** The days a chart over time needs before it draws: a line needs two. */
export const DAYS_TO_DRAW = 2;

/** From the best crown up, so what the player has earned stands still as never-played comes in. */
export const STACKED_CROWNS: readonly CrownState[] = [
  "donderful",
  "gold",
  "silver",
  "played",
  "none",
];
/** From the best rank up, as the crowns over time stack from the best crown. */
const STACKED_RANKS: readonly RankSegment[] = [...RANK_SEGMENTS].reverse();

export type RankCounts = Readonly<Record<RankSegment, number>>;
/** How many charts held each crown at the end of each day. */
type CrownPoints = readonly DayPoint<Readonly<Record<CrownState, number>>>[];
/** How many tried charts held each score rank at the end of each day. */
type RankPoints = readonly DayPoint<RankCounts>[];

/** How many charts were tried: those at each score rank, and those with none yet. */
export const triedOf = (counts: RankCounts) =>
  RANK_SEGMENTS.reduce((sum, rank) => sum + counts[rank], 0);

/** A share of the tried charts as the locale writes a percent, one decimal at most. */
export const shareFormat = (locale: string) =>
  new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

/** How many charts held each crown over time; the charts never played only by choice. */
export function CrownsOverTimeChart({
  id,
  points,
  showNever,
  parts,
  legend = "named",
  rows,
}: {
  /** Its card's: the chart is `<id>-area`, each legend item `<id>-<crown>`. */
  readonly id: string;
  readonly points: CrownPoints;
  readonly showNever: boolean;
  readonly parts: LegendParts;
  /** "figures" where a bar's legend names the same crowns: the counts alone. */
  readonly legend?: "named" | "figures";
  /** Label rows to make room for, to stand as tall as a chart with more bands. */
  readonly rows?: number;
}) {
  const { i18n } = parts;
  const { t, number, date } = i18n;
  const segments = clearSegments(i18n);
  const shown = STACKED_CROWNS.filter((crown) => showNever || crown !== "none");
  const stack: Stack<CrownState> = {
    id,
    layers: shown,
    segmentOf: (crown) => segments.find((segment) => segment.id === crown),
  };
  return (
    <AreaChart
      id={`${id}-area`}
      label={t("know.crownsOverTime")}
      times={points.map(({ at }) => Date.parse(at))}
      bands={stackedBands(stack)}
      counts={points.map(({ value }) => shown.map((crown) => value[crown]))}
      format={number}
      dateOf={date}
      {...(rows !== undefined && { rows })}
      legend={stackedLegend(stack, points, "count", legend === "figures", parts)}
    />
  );
}

/** Each score rank's share of the tried charts over time. */
export function RanksOverTimeChart({
  id,
  points,
  parts,
  legend = "named",
  rows,
}: {
  /** Its card's: the chart is `<id>-area`, each legend item `<id>-<rank>`. */
  readonly id: string;
  readonly points: RankPoints;
  readonly parts: LegendParts;
  /** "figures" where a bar's legend names the same ranks: the percents alone. */
  readonly legend?: "named" | "figures";
  /** Label rows to make room for, to stand as tall as a chart with more bands. */
  readonly rows?: number;
}) {
  const { i18n } = parts;
  const { t, date, locale } = i18n;
  const segments = rankSegments(i18n);
  const stack: Stack<RankSegment> = {
    id,
    layers: STACKED_RANKS,
    segmentOf: (rank) => segments[RANK_SEGMENTS.indexOf(rank)],
  };
  const percent = shareFormat(locale);
  return (
    <AreaChart
      id={`${id}-area`}
      label={t("know.ranksOverTime")}
      times={points.map(({ at }) => Date.parse(at))}
      bands={stackedBands(stack)}
      counts={points.map(({ value }) => {
        const total = triedOf(value);
        return STACKED_RANKS.map((rank) => (total === 0 ? 0 : (100 * value[rank]) / total));
      })}
      format={(value) => percent.format(value / 100)}
      dateOf={date}
      {...(rows !== undefined && { rows })}
      legend={stackedLegend(stack, points, "percent", legend === "figures", parts)}
    />
  );
}
