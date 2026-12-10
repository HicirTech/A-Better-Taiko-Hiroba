import { describe, expect, test } from "bun:test";

import { CHOICES, SETTINGS } from "../../core/test/game-settings-fixtures";
import { KEPT_FAVORITES } from "../src/favorites/kept-favorites";
import { KEPT_GAME_SETTINGS } from "../src/game-settings/kept-game-settings";
import { KEPT_COSTUME_EDITOR } from "../src/my-page/kept-costume-editor";
import type { KeptRead } from "../src/shared/reads/kept-read";
import type {
  CostumeEditorView,
  FavoritesView,
  GameSettingsView,
} from "../src/shared/session-port";
import { memoryStorage, refusing } from "./storage-fakes";

const COSTUME: CostumeEditorView = {
  state: {
    colorBody: 12,
    colorLimb: 13,
    colorFace: 5,
    costume1: 0,
    costume2: 21,
    costume3: 68,
    costume4: 37,
    costume5: 140,
  },
  palette: [
    { id: 3, hex: "#336699" },
    { id: 5, hex: "#FFCC00" },
  ],
  slots: [[4, 36], [21, 59], [68], [37], [140]],
};
const FAVORITES: FavoritesView = {
  folder: {
    state: { slots: ["1001", "1002", ...Array.from({ length: 28 }, () => null)] },
    songs: [
      { songNo: "1001", title: "曲1001", genre: 1 },
      { songNo: "1002", title: "曲1002", genre: null },
    ],
  },
  song: {
    state: { songNo: "1003", ura: true },
    song: { songNo: "1003", title: "曲1003", genre: 8 },
  },
};
const GAME_SETTINGS: GameSettingsView = {
  state: SETTINGS,
  choices: CHOICES,
  doubleChartsLocked: true,
};

type KeptCase = [label: string, kept: KeptRead<object>, key: string, read: object];
const KEPT: KeptCase[] = [
  ["the costume editor", KEPT_COSTUME_EDITOR, "abth.keptCostume", COSTUME],
  ["the favourites", KEPT_FAVORITES, "abth.keptFavorites", FAVORITES],
  ["the game settings", KEPT_GAME_SETTINGS, "abth.keptGameSettings", GAME_SETTINGS],
];

/** The kept text with one part of the read changed, as a store of another build may hold it. */
const keptWith = (read: object, path: readonly string[], value: unknown): string => {
  const kept = structuredClone({ v: 1, ...read }) as Record<string, unknown>;
  const parent = path
    .slice(0, -1)
    .reduce<Record<string, unknown>>((at, key) => at[key] as Record<string, unknown>, kept);
  parent[path.at(-1) ?? ""] = value;
  return JSON.stringify(kept);
};

describe("a page's last read, kept on the device until the session ends", () => {
  test.each(KEPT)(
    "comes back for %s as it was kept, and is gone once forgotten",
    (_l, kept, key, read) => {
      const storage = memoryStorage();
      expect(kept.load(storage)).toBeNull();

      kept.keep(read, storage);

      expect(JSON.parse(storage.getItem(key) ?? "null")).toEqual({ v: 1, ...read });
      expect(kept.load(storage)).toEqual(read);
      kept.forget(storage);
      expect(kept.load(storage)).toBeNull();
    },
  );

  type BrokenCase = [
    label: string,
    kept: KeptRead<object>,
    read: object,
    path: string[],
    value: unknown,
  ];
  test.each<BrokenCase>([
    ["a costume set that is not one", KEPT_COSTUME_EDITOR, COSTUME, ["state", "colorFace"], -1],
    [
      "a colour that is not one",
      KEPT_COSTUME_EDITOR,
      COSTUME,
      ["palette"],
      [{ id: 3, hex: "red" }],
    ],
    ["items that are not numbers", KEPT_COSTUME_EDITOR, COSTUME, ["slots"], [["4"]]],
    [
      "a folder that is not 30 slots",
      KEPT_FAVORITES,
      FAVORITES,
      ["folder", "state"],
      { slots: [] },
    ],
    [
      "a folder song with no title",
      KEPT_FAVORITES,
      FAVORITES,
      ["folder", "songs"],
      [{ songNo: "1" }],
    ],
    ["a 大好きな曲 of no genre known", KEPT_FAVORITES, FAVORITES, ["song", "song", "genre"], 9],
    ["a setting with no list", KEPT_GAME_SETTINGS, GAME_SETTINGS, ["choices", "voice"], null],
    [
      "a choice with no words",
      KEPT_GAME_SETTINGS,
      GAME_SETTINGS,
      ["choices", "voice"],
      [{ value: "1" }],
    ],
    ["a lock that is not a flag", KEPT_GAME_SETTINGS, GAME_SETTINGS, ["doubleChartsLocked"], "yes"],
    ["of another version", KEPT_GAME_SETTINGS, GAME_SETTINGS, ["v"], 2],
  ])("is none when what was kept holds %s", (_label, kept, read, path, value) => {
    const storage = memoryStorage();
    kept.keep(read, storage);
    storage.setItem(storage.key(0) ?? "", keptWith(read, path, value));

    expect(kept.load(storage)).toBeNull();
  });

  test("leaves out of a read what is not part of it", () => {
    const storage = memoryStorage();
    storage.setItem(
      "abth.keptCostume",
      JSON.stringify({ v: 1, ...COSTUME, palette: [{ id: 3, hex: "#336699", note: "x" }] }),
    );

    expect(KEPT_COSTUME_EDITOR.load(storage)?.palette).toEqual([{ id: 3, hex: "#336699" }]);
  });

  test("is none, and keeps nothing, where the device refuses to store", () => {
    expect(KEPT_FAVORITES.load(refusing)).toBeNull();
    expect(() => KEPT_FAVORITES.keep(FAVORITES, refusing)).not.toThrow();
    expect(() => KEPT_FAVORITES.forget(refusing)).not.toThrow();
  });
});
