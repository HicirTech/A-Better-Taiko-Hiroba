import { describe, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react/pure";

import { useMyPageCounts } from "../src/my-page/use-my-page-counts";
import type { MyPageCounts, ProfileView } from "../src/shared/session-port";
import { inADocument } from "./document";

inADocument();

const readAt = (fetchedAt: string, gold: number): MyPageCounts => ({
  crowns: { silver: 11, gold, donderful: 1 },
  panel: { countLevel: 5, ranks: { 2: 4, 3: 9, 4: 18, 5: 31, 6: 25, 7: 12, 8: 3 } },
  fetchedAt,
});
const profileOf = (counts: MyPageCounts): ProfileView => ({
  nickname: "サンプルどん",
  title: "",
  rename: "open",
  region: null,
  dan: null,
  medal: null,
  favoriteSong: null,
  favoriteFolder: [],
  ...counts,
});
const FIRST = readAt("2026-12-11T00:00:00.000Z", 2);
const SECOND = readAt("2026-12-11T03:00:00.000Z", 3);

/** A port whose kept counts grow by one read each time my page is read. */
function portKeeping() {
  let kept: MyPageCounts[] = [];
  let asked = 0;
  return {
    port: {
      myPageCounts: async () => {
        asked += 1;
        return kept;
      },
    },
    read: (counts: MyPageCounts) => {
      kept = [...kept, counts];
      return profileOf(counts);
    },
    asked: () => asked,
  };
}

describe("my page's kept counts", () => {
  test("are asked for again as each read of my page is shown, and only then", async () => {
    const device = portKeeping();
    const { result, rerender } = renderHook(
      ({ profile }) => useMyPageCounts(device.port, profile),
      {
        initialProps: { profile: device.read(FIRST) },
      },
    );
    await act(async () => undefined);
    expect(result.current).toEqual([FIRST]);

    rerender({ profile: { ...profileOf(FIRST), nickname: "あたらしい" } });
    await act(async () => undefined);
    expect(device.asked()).toBe(1);

    rerender({ profile: device.read(SECOND) });
    await act(async () => undefined);
    expect(result.current).toEqual([FIRST, SECOND]);
    expect(device.asked()).toBe(2);
  });

  test("go with the session", async () => {
    const device = portKeeping();
    const { result, rerender } = renderHook<
      readonly MyPageCounts[],
      { profile: ProfileView | null }
    >(({ profile }) => useMyPageCounts(device.port, profile), {
      initialProps: { profile: device.read(FIRST) },
    });
    await act(async () => undefined);

    rerender({ profile: null });
    expect(result.current).toEqual([]);
  });
});
