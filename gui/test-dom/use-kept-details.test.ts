import { beforeEach, describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react/pure";

import { keepDetails, loadDetails } from "../src/app/kept-details";
import { useKeptDetails } from "../src/app/use-kept-details";
import type { Page } from "../src/navigation/pages";
import type { OpenedSong } from "../src/songs/use-song-details";
import { inADocument } from "./document";

inADocument();

const OPENED: OpenedSong = { songNo: "1019", difficulty: "oni", page: "scores" };
const SONG: OpenedSong = { songNo: "1001", difficulty: null, page: "song" };

const draw = (page: Page, noSession = false) =>
  renderHook((props) => useKeptDetails(props), { initialProps: { page, noSession } });

describe("the details a launch finds left open", () => {
  beforeEach(() => localStorage.clear());

  test("go to the page they stood over, and to no other", () => {
    keepDetails({ from: "scores", opened: OPENED });
    expect(draw("scores").result.current.left).toEqual(OPENED);
    expect(draw("rating").result.current.left).toBeNull();
  });

  test("are forgotten when the launch opens on another page", () => {
    keepDetails({ from: "scores", opened: OPENED });
    draw("overview");
    expect(loadDetails()).toBeNull();
  });

  test("are forgotten when the player leaves the page", () => {
    keepDetails({ from: "scores", opened: OPENED });
    const { result, rerender } = draw("scores");
    rerender({ page: "rating", noSession: false });
    expect(result.current.left).toBeNull();
    expect(loadDetails()).toBeNull();
    rerender({ page: "scores", noSession: false });
    expect(result.current.left).toBeNull();
  });

  test("are forgotten when the session ends", () => {
    keepDetails({ from: "scores", opened: OPENED });
    const { result, rerender } = draw("scores");
    rerender({ page: "scores", noSession: true });
    expect(result.current.left).toBeNull();
    expect(loadDetails()).toBeNull();
  });

  test("are kept as they change, over the page they are on, and forgotten when closed", () => {
    const { result } = draw("overview");
    act(() => result.current.onChange(SONG));
    expect(loadDetails()).toEqual({ from: "overview", opened: SONG });

    act(() => result.current.onChange({ ...SONG, page: "scores", difficulty: "ura" }));
    expect(loadDetails()?.opened).toEqual({ songNo: "1001", difficulty: "ura", page: "scores" });

    act(() => result.current.onChange(null));
    expect(loadDetails()).toBeNull();
  });

  test("are taken once: keeping what the page opens ends the offer", () => {
    keepDetails({ from: "scores", opened: OPENED });
    const { result } = draw("scores");
    act(() => result.current.onChange(OPENED));
    expect(result.current.left).toBeNull();
    expect(loadDetails()?.opened).toEqual(OPENED);
  });
});
