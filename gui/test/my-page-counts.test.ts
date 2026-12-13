import { describe, expect, test } from "bun:test";

import {
  createMyPageCounts,
  KEPT_MY_PAGE_COUNTS,
  type KeptProfile,
  type KeptStore,
  keptMemoryStore,
  keptProfileOf,
  readMyPageCounts,
  withMyPageCounts,
} from "../src/hiroba-session";
import type { MyPageCounts, ProfileView } from "../src/shared/session-port";

const PLAYER = "000000000000";
const OTHER = "111111111111";
const HOUR_MS = 60 * 60 * 1000;
const NEWEST = Date.parse("2026-12-11T03:00:00.000Z");

/** A read of my page `hours` before the newest, its gold crowns counting the hours. */
const hoursBefore = (hours: number): MyPageCounts => ({
  crowns: { silver: 10, gold: hours, donderful: 1 },
  panel: { countLevel: 5, ranks: { 2: 4, 3: 9, 4: 18, 5: 31, 6: 25, 7: 12, 8: 3 } },
  fetchedAt: new Date(NEWEST - hours * HOUR_MS).toISOString(),
});
/** The profile kept `hours` before the newest read, as the 0.9.0 builds left it. */
const keptFor = (taikoNo: string, hours: number): KeptProfile =>
  keptProfileOf({
    taikoNo,
    view: viewAt(hours),
    pictures: {
      titlePlate: { form: "bare", title: "", dan: "none" },
      scorePanel: { level: 5 },
      medalPlate: "notShown",
      myDon: { v: "1.2" },
    },
  });
const goldOf = (kept: readonly MyPageCounts[]) => kept.map(({ crowns }) => crowns.gold);
/** My page as read `hours` before the newest read. */
const viewAt = (hours: number): ProfileView => ({
  nickname: "サンプルどん",
  title: "",
  rename: "open",
  region: null,
  dan: null,
  medal: null,
  favoriteSong: null,
  favoriteFolder: [],
  ...hoursBefore(hours),
});

describe("withMyPageCounts", () => {
  test("keeps the reads of the 48 hours before the newest, and the one before them", () => {
    const kept = [72, 50, 49, 47, 24, 1].map(hoursBefore);

    expect(goldOf(withMyPageCounts(kept, hoursBefore(0)))).toEqual([49, 47, 24, 1, 0]);
    expect(goldOf(withMyPageCounts(kept, hoursBefore(2)))).toEqual([49, 47, 24, 2, 1]);
  });

  test("keeps every read where none is older than 48 hours", () => {
    expect(goldOf(withMyPageCounts([hoursBefore(48)], hoursBefore(0)))).toEqual([48, 0]);
    expect(goldOf(withMyPageCounts([], hoursBefore(0)))).toEqual([0]);
  });
});

describe("readMyPageCounts", () => {
  test("reads the kept reads oldest first, dropping each that does not read", () => {
    const good = [hoursBefore(1), hoursBefore(3)];
    const stored = [
      good[0],
      { ...hoursBefore(2), crowns: { silver: 1, gold: -1, donderful: 0 } },
      { ...hoursBefore(2), panel: { countLevel: 5, ranks: { 2: 1 } } },
      { ...hoursBefore(2), fetchedAt: "yesterday" },
      "a read",
      good[1],
    ];

    expect(readMyPageCounts(stored)).toEqual([hoursBefore(3), hoursBefore(1)]);
  });

  test("reads nothing that is not a list", () => {
    expect(readMyPageCounts({ counts: [] })).toBeNull();
    expect(readMyPageCounts(null)).toBeNull();
  });
});

describe("createMyPageCounts", () => {
  test("keeps each read's counts for its player, and answers only the player signed in", async () => {
    let owner: string | null = PLAYER;
    const counts = createMyPageCounts({
      store: keptMemoryStore(KEPT_MY_PAGE_COUNTS),
      owner: () => owner,
    });
    await counts.keep(PLAYER, viewAt(5), null);
    await counts.keep(PLAYER, viewAt(0), null);
    await counts.keep(OTHER, viewAt(0), null);

    expect(await counts.myPageCounts()).toEqual([hoursBefore(5), hoursBefore(0)]);
    owner = OTHER;
    expect(await counts.myPageCounts()).toEqual([hoursBefore(0)]);
    owner = null;
    expect(await counts.myPageCounts()).toEqual([]);
  });

  test("leaves the read of my page alone where the store refuses its counts", async () => {
    const refusing: KeptStore<readonly MyPageCounts[]> = {
      load: async () => [],
      save: () => Promise.reject(new Error("locked")),
    };
    const counts = createMyPageCounts({ store: refusing, owner: () => PLAYER });

    expect(await counts.keep(PLAYER, viewAt(0), null)).toBeUndefined();
  });

  describe("on the first read after an update", () => {
    const counted = async (earlier: KeptProfile | null, owner = PLAYER) => {
      const counts = createMyPageCounts({
        store: keptMemoryStore(KEPT_MY_PAGE_COUNTS),
        owner: () => owner,
      });
      await counts.keep(PLAYER, viewAt(0), earlier);
      return goldOf(await counts.myPageCounts());
    };

    test("takes the kept profile of the player as the read before", async () => {
      expect(await counted(keptFor(PLAYER, 720))).toEqual([720, 0]);
    });

    test("takes nothing from no kept profile or the profile of another player", async () => {
      expect(await counted(null)).toEqual([0]);
      expect(await counted(keptFor(OTHER, 720))).toEqual([0]);
    });

    test("takes the kept profile once: later reads leave the kept counts to themselves", async () => {
      const counts = createMyPageCounts({
        store: keptMemoryStore(KEPT_MY_PAGE_COUNTS),
        owner: () => PLAYER,
      });
      await counts.keep(PLAYER, viewAt(3), keptFor(PLAYER, 720));
      await counts.keep(PLAYER, viewAt(0), keptFor(PLAYER, 3));

      expect(goldOf(await counts.myPageCounts())).toEqual([720, 3, 0]);
    });
  });
});
