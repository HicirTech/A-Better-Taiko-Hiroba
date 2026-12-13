import { chartKey } from "../scores/book";
import { COUNTED } from "./ourtaiko-formulas";
import { sameChartKey } from "./ourtaiko-lists";
import type { RatingSnapshot } from "./rating-history";
import type { ChartRating, RatingFigure } from "./types";

/** How one of a record's charts stands against the record before it. */
export type ChartChange =
  /** New to its list: into the charts that count from below them, or into the next from further. */
  | { readonly kind: "cameIn" }
  /** Out of the charts that count, into the next. */
  | { readonly kind: "wentOut" }
  /** In the list it was in: how far its own rating moved, 0 for not at all. */
  | { readonly kind: "stayed"; readonly by: number };

/** What changed from one record to the next. */
export interface RatingChanges {
  /** How far each figure moved, for the figures both records hold. */
  readonly figures: Readonly<Partial<Record<RatingFigure, number>>>;
  /** Each of the later record's charts, by its chart key. */
  readonly charts: ReadonlyMap<string, ChartChange>;
}

interface Placed {
  readonly chart: ChartRating;
  readonly place: number;
}

const counts = (place: number) => place < COUNTED;

function changeOf({ chart, place }: Placed, was: Placed | undefined): ChartChange {
  if (was === undefined || (counts(place) && !counts(was.place))) {
    return { kind: "cameIn" };
  }
  if (!counts(place) && counts(was.place)) {
    return { kind: "wentOut" };
  }
  return { kind: "stayed", by: chart.figures.rating - was.chart.figures.rating };
}

/** How a record moved from the one before it; a chart held under two song numbers is one chart. */
export function ratingChanges(before: RatingSnapshot, after: RatingSnapshot): RatingChanges {
  const was = new Map(before.charts.map((chart, place) => [sameChartKey(chart), { chart, place }]));
  const figures = Object.fromEntries(
    after.figures.flatMap(({ figure, value }) => {
      const earlier = before.figures.find((one) => one.figure === figure);
      return earlier === undefined ? [] : [[figure, value - earlier.value]];
    }),
  );
  const charts = new Map(
    after.charts.map((chart, place) => [
      chartKey(chart),
      changeOf({ chart, place }, was.get(sameChartKey(chart))),
    ]),
  );
  return { figures, charts };
}
