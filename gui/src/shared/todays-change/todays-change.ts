import type { ScoreRank } from "@abth/core";

import { dayStartOf } from "../local-day";
import { CROWNS_WORST_FIRST, RANKS_WORST_FIRST } from "../panel-colours";
import type { CrownKind, MyPageCounts } from "../session-port";

/** How many of each crown and score rank came or went since the day began; 0 for none. */
export interface TodaysChange {
  readonly crowns: Readonly<Record<CrownKind, number>>;
  readonly ranks: Readonly<Record<ScoreRank, number>>;
  /** When the read it counts from was made, where that was before the day before; else null. */
  readonly since: string | null;
}

const timeOf = (counts: MyPageCounts) => Date.parse(counts.fetchedAt);

function changeOf<Kind extends string | number>(
  kinds: readonly Kind[],
  now: Readonly<Record<Kind, number>>,
  before: Readonly<Record<Kind, number>>,
): Record<Kind, number> {
  const changes = kinds.map((kind) => [kind, now[kind] - before[kind]]);
  return Object.fromEntries(changes) as Record<Kind, number>;
}

/** The counts shown against the last read before the day's first, else the first; null where nothing changed. */
export function todaysChangeOf(
  shown: MyPageCounts,
  /** The kept reads, oldest first. */
  kept: readonly MyPageCounts[],
  now: Date,
  startHour: number,
): TodaysChange | null {
  const start = dayStartOf(now, startHour).getTime();
  if (timeOf(shown) < start) {
    return null;
  }
  // With no read before the day, its first read is where the day's changes start.
  const before =
    kept.filter((counts) => timeOf(counts) < start).at(-1) ??
    kept.find((counts) => timeOf(counts) <= timeOf(shown));
  if (before === undefined) {
    return null;
  }

  const crowns = changeOf(CROWNS_WORST_FIRST, shown.crowns, before.crowns);
  const ranks = changeOf(RANKS_WORST_FIRST, shown.panel.ranks, before.panel.ranks);
  if ([...Object.values(crowns), ...Object.values(ranks)].every((count) => count === 0)) {
    return null;
  }
  const dayBefore = dayStartOf(new Date(start - 1), startHour).getTime();
  return { crowns, ranks, since: timeOf(before) < dayBefore ? before.fetchedAt : null };
}
