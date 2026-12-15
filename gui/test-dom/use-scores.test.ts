import { describe, expect, test } from "bun:test";
import { err, ok, type Result } from "@abth/core";
import { act, renderHook } from "@testing-library/react/pure";

import { useScores } from "../src/shared/scores/use-scores";
import type { ScoresFailure, ScoresRead } from "../src/shared/session-port";
import { inADocument } from "./document";
import { portAnswering } from "./write-fakes";

inADocument();

const NONE_NEW: ScoresRead = { scores: [], unread: 0, songs: [], detailed: 0 };
const FAILURE: ScoresFailure = { kind: "unexpectedPage", detail: "path=/score_list.php" };

/** The scores after a read of all of them that answered `answer`. */
async function readOnce(answer: Result<ScoresRead, ScoresFailure>) {
  const port = portAnswering({
    refreshHiroba: async () => ok(undefined),
    scores: async () => NONE_NEW,
    readScores: async () => answer,
    scoresProgress: async () => null,
  });
  const { result } = renderHook(() => useScores(port, () => undefined));
  await act(() => result.current.read());
  return result;
}

describe("what a read of the scores said", () => {
  test("stays as the kept scores are brought in after it, and goes as a page opens", async () => {
    const scores = await readOnce(ok(NONE_NEW));
    expect(scores.current.nothingNew).toBe(true);

    await act(async () => scores.current.bring());
    expect(scores.current.nothingNew).toBe(true);
    await act(async () => scores.current.load());
    expect(scores.current.nothingNew).toBe(false);
  });

  test("stays a failure as they are brought in after it, until a page opens", async () => {
    const scores = await readOnce(err(FAILURE));
    expect(scores.current.failure).toEqual(FAILURE);

    await act(async () => scores.current.bring());
    expect(scores.current.failure).toEqual(FAILURE);
    await act(async () => scores.current.load());
    expect(scores.current.failure).toBeNull();
  });
});
