import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import type { ScoreRank } from "@abth/core";

import type { CrownKind, MyPageCounts } from "../src/shared/session-port";
import { todaysChangeOf } from "../src/shared/todays-change/todays-change";

const ZONE = process.env.TZ;
const RANKS: Record<ScoreRank, number> = { 2: 4, 3: 9, 4: 18, 5: 31, 6: 25, 7: 12, 8: 3 };
const NO_RANK_CHANGE: Record<ScoreRank, number> = { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };

interface Counted {
  readonly crowns?: Partial<Record<CrownKind, number>>;
  readonly ranks?: Partial<Record<ScoreRank, number>>;
}

/** A read of my page at `time`, its counts a made-up player's but for those given. */
const readAt = (time: string, { crowns, ranks }: Counted = {}): MyPageCounts => ({
  fetchedAt: new Date(time).toISOString(),
  crowns: { silver: 11, gold: 2, donderful: 1, ...crowns },
  panel: { countLevel: 5, ranks: { ...RANKS, ...ranks } },
});

const LAST_NIGHT = readAt("2026-12-10T22:00:00+09:00");
const MORNING = readAt("2026-12-11T09:00:00+09:00", { crowns: { gold: 3 } });
const NOON = readAt("2026-12-11T12:00:00+09:00", {
  crowns: { silver: 10, gold: 4 },
  ranks: { 4: 17, 5: 32 },
});
const AFTER_NOON = new Date("2026-12-11T13:00:00+09:00");

beforeEach(() => {
  process.env.TZ = "Asia/Tokyo";
});

afterEach(() => {
  if (ZONE === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = ZONE;
  }
});

describe("todaysChangeOf", () => {
  test("adds up the day's reads: the counts shown against the last read before the day's first", () => {
    expect(todaysChangeOf(NOON, [LAST_NIGHT, MORNING, NOON], AFTER_NOON, 8)).toEqual({
      crowns: { silver: -1, gold: 2, donderful: 0 },
      ranks: { ...NO_RANK_CHANGE, 4: -1, 5: 1 },
      since: null,
    });
  });

  test("counts the read shown even where the kept reads do not hold it yet", () => {
    expect(todaysChangeOf(NOON, [LAST_NIGHT], AFTER_NOON, 8)?.crowns).toEqual({
      silver: -1,
      gold: 2,
      donderful: 0,
    });
  });

  test("on a first day with several reads, counts from the day's first read", () => {
    expect(todaysChangeOf(NOON, [MORNING, NOON], AFTER_NOON, 8)).toEqual({
      crowns: { silver: -1, gold: 1, donderful: 0 },
      ranks: { ...NO_RANK_CHANGE, 4: -1, 5: 1 },
      since: null,
    });
  });

  test("shows nothing where the day's first read has nothing before it and none after", () => {
    expect(todaysChangeOf(MORNING, [MORNING], AFTER_NOON, 8)).toBeNull();
    expect(todaysChangeOf(MORNING, [], AFTER_NOON, 8)).toBeNull();
  });

  test("shows nothing for a profile read before the day began", () => {
    const before = readAt("2026-12-09T20:00:00+09:00", { crowns: { gold: 1 } });

    expect(
      todaysChangeOf(LAST_NIGHT, [before], new Date("2026-12-11T08:30:00+09:00"), 8),
    ).toBeNull();
  });

  test("shows nothing where the day's reads changed nothing", () => {
    const again = readAt("2026-12-11T10:00:00+09:00");

    expect(todaysChangeOf(again, [LAST_NIGHT, again], AFTER_NOON, 8)).toBeNull();
  });

  test("names the read it counts from where that is older than the day before", () => {
    const older = (time: string) => todaysChangeOf(NOON, [readAt(time), NOON], AFTER_NOON, 8);

    expect(older("2026-12-08T21:00:00+09:00")?.since).toBe("2026-12-08T12:00:00.000Z");
    expect(older("2026-12-10T07:59:00+09:00")?.since).toBe("2026-12-09T22:59:00.000Z");
    expect(older("2026-12-10T08:00:00+09:00")?.since).toBeNull();
  });

  test("counts the day from the hour it starts at", () => {
    const early = readAt("2026-12-11T05:00:00+09:00", { crowns: { gold: 1 } });
    const kept = [LAST_NIGHT, early, MORNING];
    const at = new Date("2026-12-11T10:00:00+09:00");

    expect(todaysChangeOf(MORNING, kept, at, 8)?.crowns.gold).toBe(2);
    expect(todaysChangeOf(MORNING, kept, at, 4)?.crowns.gold).toBe(1);
    expect(todaysChangeOf(MORNING, kept, at, 10)).toBeNull();
  });
});
