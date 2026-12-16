import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react/pure";

import { useScoresLook } from "../src/scores/use-scores-look";
import type { ShownDifficulty } from "../src/shared/song-catalogue/shown-difficulty";
import { inADocument } from "./document";

inADocument();

const lookFrom = (shown: ShownDifficulty) =>
  renderHook(({ difficulty }) => useScoresLook(difficulty, "recent"), {
    initialProps: { difficulty: shown },
  });

describe("what Scores is searched for, narrowed to and sorted by", () => {
  test("starts on Settings' difficulty, with its Ura charts, and Settings' sort", () => {
    const { result } = lookFrom("oni");
    expect(result.current).toMatchObject({
      query: "",
      filter: { genres: [], difficulties: ["oni", "ura"], stars: [] },
      sort: "recent",
    });
  });

  test("stays as the player leaves it, one part at a time, however often it is drawn", () => {
    const { result, rerender } = lookFrom("oni");
    act(() => {
      result.current.narrow({ difficulties: ["easy"] });
      result.current.narrow({ stars: [3] });
    });
    act(() => result.current.search("ドン"));
    act(() => result.current.sortBy(null));

    rerender({ difficulty: "oni" });
    expect(result.current).toMatchObject({
      query: "ドン",
      filter: { genres: [], difficulties: ["easy"], stars: [3] },
      sort: null,
    });
  });

  test("goes back to Settings' choices as the page is left, and follows them as they change", () => {
    const { result, rerender } = lookFrom("oni");
    act(() => {
      result.current.search("ドン");
      result.current.sortBy(null);
    });
    act(() => result.current.reset());
    expect(result.current).toMatchObject({ query: "", sort: "recent" });

    rerender({ difficulty: "hard" });
    expect(result.current.filter.difficulties).toEqual(["hard"]);
  });
});
