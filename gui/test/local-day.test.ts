import { afterEach, describe, expect, test } from "bun:test";

import { dayStartOf } from "../src/shared/local-day";

const ZONE = process.env.TZ;

/** Reads `now` and works out its day in `zone`, as a device set to that zone does. */
function startIn(zone: string, now: string, hour: number): string {
  process.env.TZ = zone;
  return dayStartOf(new Date(now), hour).toISOString();
}

afterEach(() => {
  if (ZONE === undefined) {
    delete process.env.TZ;
  } else {
    process.env.TZ = ZONE;
  }
});

describe("dayStartOf", () => {
  test("starts the day at its hour: before it is still the day before, from it on today", () => {
    expect(startIn("Asia/Tokyo", "2026-12-11T07:59:59+09:00", 8)).toBe("2026-12-09T23:00:00.000Z");
    expect(startIn("Asia/Tokyo", "2026-12-11T08:00:00+09:00", 8)).toBe("2026-12-10T23:00:00.000Z");
    expect(startIn("Asia/Tokyo", "2026-12-11T21:30:00+09:00", 8)).toBe("2026-12-10T23:00:00.000Z");
  });

  test("keeps a night past midnight in the day it began, and starts at midnight for hour 0", () => {
    expect(startIn("Asia/Tokyo", "2026-12-12T00:30:00+09:00", 8)).toBe("2026-12-10T23:00:00.000Z");
    expect(startIn("Asia/Tokyo", "2027-01-01T03:00:00+09:00", 8)).toBe("2026-12-30T23:00:00.000Z");
    expect(startIn("Asia/Tokyo", "2026-12-12T00:30:00+09:00", 0)).toBe("2026-12-11T15:00:00.000Z");
  });

  test("counts the day in the zone the device is set to, which may change between two reads", () => {
    const now = "2026-12-10T23:30:00.000Z";

    expect(startIn("Asia/Tokyo", now, 8)).toBe("2026-12-10T23:00:00.000Z");
    expect(startIn("America/New_York", now, 8)).toBe("2026-12-10T13:00:00.000Z");
    expect(startIn("Pacific/Auckland", now, 8)).toBe("2026-12-10T19:00:00.000Z");
  });

  test("starts a day whose hour the clock skips as the clock goes on, and the next at its hour", () => {
    // New York's clocks go from 2:00 to 3:00 on 8 March 2026.
    expect(startIn("America/New_York", "2026-03-08T12:00:00-04:00", 2)).toBe(
      "2026-03-08T07:00:00.000Z",
    );
    expect(startIn("America/New_York", "2026-03-09T01:00:00-04:00", 2)).toBe(
      "2026-03-08T07:00:00.000Z",
    );
    expect(startIn("America/New_York", "2026-03-09T02:00:00-04:00", 2)).toBe(
      "2026-03-09T06:00:00.000Z",
    );
  });

  test("keeps days 23 and 25 hours long across a change of daylight saving time", () => {
    // New York's clocks go forward on 8 March 2026 and back from 2:00 to 1:00 on 1 November.
    expect(startIn("America/New_York", "2026-03-08T09:00:00-04:00", 8)).toBe(
      "2026-03-08T12:00:00.000Z",
    );
    expect(startIn("America/New_York", "2026-03-08T07:30:00-04:00", 8)).toBe(
      "2026-03-07T13:00:00.000Z",
    );
    expect(startIn("America/New_York", "2026-11-01T09:00:00-05:00", 8)).toBe(
      "2026-11-01T13:00:00.000Z",
    );
    expect(startIn("America/New_York", "2026-11-01T07:30:00-05:00", 8)).toBe(
      "2026-10-31T12:00:00.000Z",
    );
  });

  test("starts a day whose hour the clock passes twice at its first pass", () => {
    expect(startIn("America/New_York", "2026-11-01T01:30:00-05:00", 1)).toBe(
      "2026-11-01T05:00:00.000Z",
    );
  });
});
