import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react/pure";
import { song } from "../../core/test/song-fixtures";
import type { ListedSong } from "../src/shared/song-catalogue/use-song-catalogue";
import {
  type DetailsKeeping,
  type OpenedSong,
  useSongDetails,
} from "../src/songs/use-song-details";
import { inADocument } from "./document";

inADocument();

const listed = (songNo: string): ListedSong => ({ ...song({ songNo }), chineseNames: [] });
const ALPHA = listed("1001");
const BETA = listed("1002");
const SONGS = new Map([ALPHA, BETA].map((one) => [one.songNo, one]));

describe("the song whose details stand over a page", () => {
  test("is none until a song opens, then that song until it closes", () => {
    const { result } = renderHook(() => useSongDetails(SONGS));
    expect(result.current).toMatchObject({ opened: null, song: null, shown: false });

    act(() => result.current.open("1002", null, "song"));
    expect(result.current).toMatchObject({ song: BETA, shown: true });

    act(() => result.current.close());
    expect(result.current).toMatchObject({ opened: null, song: null, shown: false });
  });

  test("opens on the chart and the page asked for", () => {
    const { result } = renderHook(() => useSongDetails(SONGS));

    act(() => result.current.open("1001", "ura", "scores"));
    expect(result.current.opened).toEqual({ songNo: "1001", difficulty: "ura", page: "scores" });

    act(() => result.current.open("1002", null, "song"));
    expect(result.current.opened).toEqual({ songNo: "1002", difficulty: null, page: "song" });
  });

  test("stays open on a song the list does not hold, with no entry of the list", () => {
    const { result } = renderHook(() => useSongDetails(SONGS));

    act(() => result.current.open("1538", "oni", "scores"));
    expect(result.current).toMatchObject({ song: null, shown: true });
    expect(result.current.opened?.songNo).toBe("1538");
  });

  test("shows no song once the list drops it, and stays open until it is closed", () => {
    const { result, rerender } = renderHook(({ songs }) => useSongDetails(songs), {
      initialProps: { songs: SONGS },
    });
    act(() => result.current.open("1001", null, "song"));

    rerender({ songs: new Map([[BETA.songNo, BETA]]) });
    expect(result.current).toMatchObject({ song: null, shown: true });
  });

  test("opens and closes through the same functions at every render", () => {
    const { result, rerender } = renderHook(() => useSongDetails(SONGS));
    const { open, close } = result.current;

    act(() => open("1001", null, "song"));
    rerender();
    expect(result.current.open).toBe(open);
    expect(result.current.close).toBe(close);
  });
});

describe("the details a launch left open", () => {
  const LEFT = { songNo: "1002", difficulty: "oni", page: "scores" } as const;
  const keepingOf = (left: DetailsKeeping["left"]) => {
    const told: (OpenedSong | null)[] = [];
    return { told, keeping: { left, onChange: (opened) => told.push(opened) } as DetailsKeeping };
  };

  test("open again on the same chart and page once the list holds the song", () => {
    const { keeping } = keepingOf(LEFT);
    const { result } = renderHook(() => useSongDetails(SONGS, keeping, "ready"));
    expect(result.current).toMatchObject({ opened: LEFT, song: BETA, shown: true, waiting: false });
  });

  test("wait while the list is read, then open", () => {
    const { keeping } = keepingOf(LEFT);
    const { result, rerender } = renderHook(
      ({ songs, list }) => useSongDetails(songs, keeping, list),
      {
        initialProps: { songs: new Map() as typeof SONGS, list: "loading" as "loading" | "ready" },
      },
    );
    expect(result.current).toMatchObject({ opened: null, waiting: true });

    rerender({ songs: SONGS, list: "ready" });
    expect(result.current).toMatchObject({ opened: LEFT, waiting: false });
  });

  test("wait for the kept scores too, so no played chart is said to be unplayed", () => {
    const { keeping, told } = keepingOf(LEFT);
    const { result, rerender } = renderHook(
      ({ scoresIn }) => useSongDetails(SONGS, keeping, "ready", scoresIn),
      { initialProps: { scoresIn: false } },
    );
    expect(result.current).toMatchObject({ opened: null, waiting: true });
    expect(told).toEqual([]);

    rerender({ scoresIn: true });
    expect(result.current).toMatchObject({ opened: LEFT, waiting: false });
  });

  test("open nothing for a song the list lacks, and say none is open", () => {
    const { keeping, told } = keepingOf({ ...LEFT, songNo: "1538" });
    const { result } = renderHook(() => useSongDetails(SONGS, keeping, "ready"));
    expect(result.current).toMatchObject({ opened: null, shown: false, waiting: false });
    expect(told).toEqual([null]);
  });

  test("open nothing when the list could not be read", () => {
    const { keeping, told } = keepingOf(LEFT);
    const { result } = renderHook(() => useSongDetails(new Map(), keeping, "failed"));
    expect(result.current.shown).toBe(false);
    expect(told).toEqual([null]);
  });

  test("open nothing where none was left", () => {
    const { keeping, told } = keepingOf(null);
    const { result } = renderHook(() => useSongDetails(SONGS, keeping, "ready"));
    expect(result.current).toMatchObject({ opened: null, waiting: false });
    expect(told).toEqual([]);
  });

  test("tell what is open as it turns, and that none is once closed", () => {
    const { keeping, told } = keepingOf(null);
    const { result } = renderHook(() => useSongDetails(SONGS, keeping, "ready"));
    act(() => result.current.open("1001", null, "song"));
    act(() => result.current.keep({ songNo: "1001", difficulty: "hard", page: "scores" }));
    act(() => result.current.close());
    expect(told).toEqual([{ songNo: "1001", difficulty: "hard", page: "scores" }, null]);
  });

  test("let a song opened meanwhile stand, with nothing reopened over it", () => {
    const { keeping } = keepingOf(LEFT);
    const { result } = renderHook(() => useSongDetails(new Map(), keeping, "loading"));
    act(() => result.current.open("1001", null, "song"));
    expect(result.current.waiting).toBe(false);
  });
});
