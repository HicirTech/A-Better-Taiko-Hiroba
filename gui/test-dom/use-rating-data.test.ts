import { afterEach, describe, expect, mock, setSystemTime, test } from "bun:test";
import { ok, type RatingSystem } from "@abth/core";
import { act, cleanup, renderHook } from "@testing-library/react/pure";

import { keepRatingData } from "../src/rating/rating-data-cache";
import { useRatingData } from "../src/rating/use-rating-data";
import { inADocument } from "./document";

inADocument();

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-13T10:00:00Z");
// One Oni chart in V1's shape, enough for its parser to take the copy.
const V1_TEXT = JSON.stringify([
  {
    id: 1,
    constants: {
      oni: {
        constant: 10.2,
        totalNotes: 831,
        composite: 17.37,
        avgDensity: 43.8,
        instDensity: 63.55,
        separation: 73.23,
        bpmChange: 0,
      },
    },
  },
]);

const portReading = () => ({
  readRatingData: mock(async (_system: RatingSystem) => ok({ text: V1_TEXT, sentAt: Date.now() })),
  ratingHistory: mock(async () => []),
  keepRating: mock(async () => []),
});

/** The systems whose data was read as a read of the scores ended. */
async function readAsScoresAreRead(): Promise<RatingSystem[]> {
  setSystemTime(NOW);
  const port = portReading();
  const { rerender } = renderHook(
    ({ reading }: { reading: boolean }) =>
      useRatingData(port, "ourtaikoV1", { view: null, reading }),
    { initialProps: { reading: true } },
  );
  await act(async () => rerender({ reading: false }));
  return port.readRatingData.mock.calls.map(([system]) => system);
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  setSystemTime();
});

describe("the ratings' data", () => {
  test("is read again as a read of the scores ends, once the device's copy is a day old", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW - DAY_MS });

    expect(await readAsScoresAreRead()).toEqual(["ourtaikoV1"]);
  });

  test("keeps a copy under a day old", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW - DAY_MS + 60_000 });

    expect(await readAsScoresAreRead()).toEqual([]);
  });

  test("reads nothing for a rating with no copy on the device", async () => {
    expect(await readAsScoresAreRead()).toEqual([]);
  });
});
