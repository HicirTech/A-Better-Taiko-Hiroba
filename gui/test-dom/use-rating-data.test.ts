import { afterEach, describe, expect, mock, setSystemTime, test } from "bun:test";
import { err, ok, type RatingSystem } from "@abth/core";
import { act, cleanup, renderHook } from "@testing-library/react/pure";

import { keepRatingData, loadRatingData } from "../src/rating/rating-data-cache";
import { useRatingData } from "../src/rating/use-rating-data";
import { inADocument } from "./document";

inADocument();

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = Date.parse("2026-12-13T10:00:00Z");
// One Oni chart in V1's shape, enough for its parser to take the copy.
const feedOf = (...songNos: readonly number[]) =>
  JSON.stringify(
    songNos.map((id) => ({
      id,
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
    })),
  );
const V1_TEXT = feedOf(1);

type DataPort = Parameters<typeof useRatingData>[0];
type DataAnswer = Awaited<ReturnType<DataPort["readRatingData"]>>;
const V1_READ = (): DataAnswer => ok({ text: V1_TEXT, sentAt: Date.now() });

/** Reads the scores to their end, with the rating's data answering as `answer` says. */
async function scoresRead(answer: () => DataAnswer = V1_READ) {
  setSystemTime(NOW);
  const readRatingData = mock(async (_system: RatingSystem) => answer());
  const port: DataPort = {
    readRatingData,
    ratingHistory: async () => [],
    keepRating: async () => [],
  };
  const { rerender, result } = renderHook(
    ({ reading }: { reading: boolean }) =>
      useRatingData(port, "ourtaikoV1", { view: null, reading }),
    { initialProps: { reading: true } },
  );
  await act(async () => rerender({ reading: false }));
  return { asked: readRatingData.mock.calls.map(([system]) => system), result };
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  setSystemTime();
});

describe("the ratings' data", () => {
  test("is read again as a read of the scores ends, once the device's copy is a day old", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW - DAY_MS });

    expect((await scoresRead()).asked).toEqual(["ourtaikoV1"]);
  });

  test("keeps a copy under a day old", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW - DAY_MS + 60_000 });

    expect((await scoresRead()).asked).toEqual([]);
  });

  test("reads nothing for a rating with no copy on the device", async () => {
    expect((await scoresRead()).asked).toEqual([]);
  });

  test("rates on from the copy, without a word, when that read fails", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW - DAY_MS });
    const { asked, result } = await scoresRead(() => err({ code: "unreachable" }));

    expect(asked).toEqual(["ourtaikoV1"]);
    expect(result.current.data?.songs.has("1")).toBe(true);
    expect(result.current.failure).toBeNull();
  });

  test("says why a read the player asked for failed", async () => {
    keepRatingData("ourtaikoV1", { text: V1_TEXT, sentAt: NOW });
    const { result } = await scoresRead(() => err({ code: "unreachable" }));
    await act(() => result.current.read());

    expect(result.current.failure).toBe("unreachable");
  });

  test("keeps the charts only the supplement has when the supplement does not come", async () => {
    keepRatingData("ourtaikoV1", { text: feedOf(1, 1531), sentAt: NOW - DAY_MS });
    const { result } = await scoresRead(() =>
      ok({ text: V1_TEXT, sentAt: NOW, lacksSupplement: true }),
    );

    expect([...(result.current.data?.songs.keys() ?? [])].sort()).toEqual(["1", "1531"]);
    const kept = loadRatingData("ourtaikoV1");
    expect(kept?.sentAt).toBe(NOW);
    expect(kept?.text).toContain("1531");
  });
});
