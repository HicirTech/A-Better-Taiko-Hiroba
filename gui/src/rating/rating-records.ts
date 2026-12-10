import {
  chartKey,
  MAX_RATING_SNAPSHOTS,
  type PlayerRating,
  pastRatings,
  type RatingChanges,
  type RatingData,
  type RatingSnapshot,
  scoreBefore,
  snapshotOf,
  withSnapshot,
} from "@abth/core";
import { localDayOf } from "../shared/local-day";
import type { ScoresView, ScoreView } from "../shared/session-port";

/** A rating to look back on; `estimated` where some chart's hits in it were worked out. */
export interface RatingRecord extends RatingSnapshot {
  readonly estimated: boolean;
}

/** A record against the one before it: that record, and what moved since. */
export interface RecordComparison {
  readonly before: RatingSnapshot;
  readonly changes: RatingChanges;
}

/** When a rating stood: its scores' newest read, or now where only the rating's data moved. */
export function timeOf(view: ScoresView, last: string | undefined): string {
  // ISO times, so the newest is the greatest.
  const read = view.scores.reduce(
    (newest, { fetchedAt }) => (fetchedAt > newest ? fetchedAt : newest),
    "",
  );
  return last === undefined || read > last ? read : new Date().toISOString();
}

/** Oldest first: the log's days before the kept ratings, those kept, then today's as it is kept. */
export function ratingRecords(
  kept: readonly RatingSnapshot[],
  view: ScoresView,
  data: RatingData,
  rated: PlayerRating,
): readonly RatingRecord[] {
  const past =
    kept.length >= MAX_RATING_SNAPSHOTS
      ? []
      : pastRatings(
          view.scores,
          view.scores.flatMap(({ changes }) => changes),
          data,
          localDayOf,
          kept[0]?.at ?? null,
        );
  const earlier = [
    ...past.map(({ at, rating, estimated }) => ({ ...snapshotOf(rating, at), estimated })),
    ...kept.map((snapshot) => ({ ...snapshot, estimated: false })),
  ];
  const today = { ...snapshotOf(rated, timeOf(view, kept.at(-1)?.at)), estimated: false };
  return withSnapshot(earlier, today, Number.POSITIVE_INFINITY);
}

/** A chart's play as it stood at a time, its later changes undone; as now where none tells it. */
export function playAt(score: ScoreView, at: string): ScoreView {
  const later = score.changes.filter(({ to }) => to.fetchedAt !== null && to.fetchedAt > at);
  const [first] = later;
  const { crown, record } = scoreBefore(score, later);
  return first === undefined || record === null
    ? score
    : { ...score, crown, scoreRank: first.from.scoreRank, record };
}

/** Each of a record's charts' plays as they stood then, by chart key. */
export function playsAt(
  record: RatingSnapshot,
  scoreOf: ReadonlyMap<string, ScoreView>,
): ReadonlyMap<string, ScoreView> {
  return new Map(
    record.charts.flatMap((chart) => {
      const score = scoreOf.get(chartKey(chart));
      return score === undefined ? [] : [[chartKey(chart), playAt(score, record.at)]];
    }),
  );
}
