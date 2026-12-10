import { describe, expect, test } from "bun:test";

import {
  type ChartChange,
  type ChartRating,
  type Level,
  type RatingFigure,
  type RatingSnapshot,
  ratingChanges,
} from "../src/index";

const THEN = "2026-12-01T10:00:00.000Z";
const NOW = "2026-12-05T10:00:00.000Z";

const chartOf = (songNo: string, rating: number, level: Level = 4): ChartRating => ({
  songNo,
  level,
  accuracy: 0.98,
  constant: 10,
  figures: { rating },
});
// Twenty-one charts, 30 down to 10: the first twenty count, the last is the next.
const TWENTY_ONE = Array.from({ length: 21 }, (_, place) => chartOf(`${place + 1}`, 30 - place));
const recordOf = (
  at: string,
  charts: readonly ChartRating[],
  figures: Readonly<Partial<Record<RatingFigure, number>>> = {},
): RatingSnapshot => ({
  at,
  figures: Object.entries({ rating: 10, power: 8, stamina: 7, ...figures }).map(
    ([figure, value]) => ({ figure: figure as RatingFigure, value, compensated: false }),
  ),
  charts,
});
const changeOf = (before: RatingSnapshot, after: RatingSnapshot, songNo: string) =>
  ratingChanges(before, after).charts.get(`${songNo}/4`);
const STAYED: ChartChange = { kind: "stayed", by: 0 };

describe("ratingChanges", () => {
  const before = recordOf(THEN, TWENTY_ONE);

  test("a chart new to those that count came in, and the one it pushed down went out", () => {
    const after = recordOf(NOW, [chartOf("99", 31), ...TWENTY_ONE]);
    expect(changeOf(before, after, "99")).toEqual({ kind: "cameIn" });
    expect(changeOf(before, after, "20")).toEqual({ kind: "wentOut" });
    expect(changeOf(before, after, "21")).toEqual(STAYED);
    expect(changeOf(before, after, "1")).toEqual(STAYED);
  });

  test("a chart from the next into those that count came in", () => {
    const risen = chartOf("21", 11.5);
    const after = recordOf(NOW, [...TWENTY_ONE.slice(0, 19), risen, TWENTY_ONE[19] as ChartRating]);
    expect(changeOf(before, after, "21")).toEqual({ kind: "cameIn" });
    expect(changeOf(before, after, "20")).toEqual({ kind: "wentOut" });
  });

  test("a chart new to the next came in", () => {
    const after = recordOf(NOW, [...TWENTY_ONE, chartOf("99", 9)]);
    expect(changeOf(before, after, "99")).toEqual({ kind: "cameIn" });
  });

  test("a chart that rose in its list tells how far", () => {
    const after = recordOf(
      NOW,
      TWENTY_ONE.map((chart) => (chart.songNo === "5" ? chartOf("5", 26.5) : chart)),
    );
    expect(changeOf(before, after, "5")).toEqual({ kind: "stayed", by: 0.5 });
  });

  test("a skill that fell moved by a negative amount, the rest by none", () => {
    const after = recordOf(NOW, TWENTY_ONE, { power: 7.5 });
    expect(ratingChanges(before, after).figures).toEqual({ rating: 0, power: -0.5, stamina: 0 });
  });

  test("a figure the record before lacks moved by nothing told", () => {
    const after = recordOf(NOW, TWENTY_ONE, { burst: 6 });
    expect(ratingChanges(before, after).figures.burst).toBeUndefined();
  });

  test("a chart held under its pair's other song number is the same chart", () => {
    const pair = recordOf(THEN, [chartOf("399", 12)]);
    const after = recordOf(NOW, [chartOf("400", 12.5)]);
    expect(ratingChanges(pair, after).charts.get("400/4")).toEqual({ kind: "stayed", by: 0.5 });
  });

  test("tells each of the later record's charts and none of the earlier one's alone", () => {
    const after = recordOf(NOW, TWENTY_ONE.slice(1));
    expect([...ratingChanges(before, after).charts.keys()]).toEqual(
      TWENTY_ONE.slice(1).map(({ songNo }) => `${songNo}/4`),
    );
  });
});
