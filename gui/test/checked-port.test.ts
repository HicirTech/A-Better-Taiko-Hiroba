import { describe, expect, test } from "bun:test";

import { SETTINGS } from "../../core/test/game-settings-fixtures";
import { checkedPort, type HirobaSessionPort, PORT_ARGUMENTS } from "../src/shared/session-port";

const SET = {
  colorBody: 12,
  colorLimb: 12,
  colorFace: 5,
  costume1: 0,
  costume2: 21,
  costume3: 68,
  costume4: 37,
  costume5: 140,
};

type Verb = keyof HirobaSessionPort;
type VerbCase = [verb: Verb, taken: unknown[], refused: unknown[]];
const TITLE = { title: "サンプルの称号" };
const TARGET = { id: 106, title: "サンプルの称号" };
const NAME = { nickname: "サンプルどん" };
const FOLDER = { slots: ["1178", "365", ...Array<null>(28).fill(null)] };
const CASES: VerbCase[] = [
  ["isSignedIn", [], [undefined]],
  ["signIn", [], ["https://example.test/"]],
  ["cancelSignIn", [], [null]],
  ["readProfile", [], [{ force: true }]],
  ["keptProfile", [], [1]],
  ["myPageCounts", [], ["000000000000"]],
  ["refreshHiroba", [], [true]],
  ["signOut", [], [1]],
  ["openCostumeEditor", [], [{ url: "https://example.test/" }]],
  ["openTitleEditor", [], [{ url: "https://example.test/" }]],
  ["previewCostume", [SET], [{ ...SET, url: "https://example.test/" }]],
  ["readPicture", [{ kind: "myDon" }], [{ kind: "myDon", fn: "mydon_111111111111" }]],
  [
    "changeCostume",
    [{ expected: SET, target: SET }],
    [{ expected: SET, target: { ...SET, costume1: -1 } }],
  ],
  [
    "changeTitle",
    [{ expected: TITLE, target: TARGET }],
    [{ expected: TITLE, target: { ...TARGET, id: null } }],
  ],
  [
    "changeName",
    [{ expected: NAME, target: { nickname: "あたらしい" } }],
    [{ expected: NAME, target: { nickname: "" } }],
  ],
  ["costumeHistory", [], [{}]],
  ["folderHistory", [], [{}]],
  ["readUpdateFeed", [], [{ url: "https://example.test/update.json" }]],
  ["openFavorites", [], [{ init: 1 }]],
  [
    "changeFolder",
    [{ expected: FOLDER, target: ["365", "1178"] }],
    [{ expected: FOLDER, target: ["365", "365"] }],
  ],
  [
    "changeFavoriteSong",
    [{ expected: { songNo: "1178", ura: true }, target: { songNo: null, ura: false } }],
    [{ expected: { songNo: "1178", ura: false }, target: { songNo: null, ura: true } }],
  ],
  ["readSongPicker", [], [{ genre: 1 }]],
  ["openGameSettings", [], [{ page: "mypage_other_setting.php" }]],
  [
    "changeGameSettings",
    [{ expected: SETTINGS, target: { ...SETTINGS, speed: "35" } }],
    [{ expected: SETTINGS, target: { ...SETTINGS, area_id: "26" } }],
  ],
  ["scores", [], [{ taikoNo: "000000000000" }]],
  ["listedCharts", [], [{ taikoNo: "000000000000" }]],
  ["readScores", [], [{ full: true }]],
  ["readEveryScore", [], [{ full: true }]],
  ["readSongScores", ["1178", null], ["1178&level=5", null]],
  ["scoresProgress", [], [1]],
  ["readSongCatalogue", [null], ["0&genre=1"]],
  ["readChineseNames", [], [{ gcmlimit: "max" }]],
  ["readRatingData", ["ourtaikoV1"], ["https://example.test/feed"]],
  ["ratingHistory", ["ourtaikoV2"], ["ourtaikoV3"]],
  [
    "keepRating",
    ["ourtaikoV1", { at: "2026-10-28T00:00:00.000Z", figures: [], charts: [] }],
    ["ourtaikoV1", { at: 0, figures: [], charts: [] }],
  ],
  [
    "readChartPicture",
    ["https://file.taiko.wiki/fumen/670/oni", "any"],
    ["file:///etc/passwd", "any"],
  ],
  ["readCdnChart", ["1001", "oni", "any"], ["../1001", "oni", "any"]],
  ["readChartDensity", ["1001", false], ["1001/../oni.tja", false]],
  ["readChartTja", ["1001"], ["1001/../oni.tja"]],
  ["readDrawnChart", ["1001", "oni"], ["1001", "inner"]],
  ["keepDrawnChart", ["1001", "oni", new Uint8Array(8)], ["1001", "oni", "a picture"]],
  ["readPipelines", [12], [1001]],
];

function recordingPort() {
  const calls: { verb: string; args: unknown[] }[] = [];
  const verbs = Object.fromEntries(
    Object.keys(PORT_ARGUMENTS).map((verb) => [
      verb,
      async (...args: unknown[]) => {
        calls.push({ verb, args });
        return `answer to ${verb}`;
      },
    ]),
  );
  return { calls, port: verbs as unknown as HirobaSessionPort };
}

describe("checkedPort", () => {
  test("has a case for every verb of the port, so a verb added later is checked here too", () => {
    expect<string[]>(CASES.map(([verb]) => verb).sort()).toEqual(
      Object.keys(PORT_ARGUMENTS).sort(),
    );
  });

  test.each(CASES)("%s passes on what it takes", async (verb, taken) => {
    const { calls, port } = recordingPort();
    const asked = (checkedPort(port)[verb] as (...args: unknown[]) => Promise<unknown>)(...taken);
    expect(await asked).toBe(`answer to ${verb}`);
    expect(calls).toEqual([{ verb, args: taken }]);
  });

  test.each(CASES)(
    "%s rejects what it refuses, without the verb seeing it",
    async (verb, _taken, refused) => {
      const { calls, port } = recordingPort();
      const asked = (checkedPort(port)[verb] as (...args: unknown[]) => Promise<unknown>)(
        ...refused,
      );
      await expect(asked).rejects.toThrow(`Refused ${verb}: arguments it does not take`);
      expect(calls).toEqual([]);
    },
  );

  test("takes a folder change naming the sets of its folders, and refuses names no set could carry", async () => {
    const { calls, port } = recordingPort();
    const checked = checkedPort(port);
    const change = (names: unknown) =>
      checked.changeFolder({ expected: FOLDER, target: ["365"], names } as never);

    expect<unknown>(await change({ expected: "練習用", target: null })).toBe(
      "answer to changeFolder",
    );
    for (const refused of [
      { expected: "", target: null },
      { expected: null, target: "x".repeat(41) },
      { expected: null },
      null,
    ]) {
      await expect(change(refused)).rejects.toThrow("Refused changeFolder");
    }
    expect(calls).toHaveLength(1);
  });

  test("rejects a call with an argument too many, even to a verb that takes none", async () => {
    const { calls, port } = recordingPort();
    const checked = checkedPort(port);
    await expect(checked.readProfile(...([1] as unknown as []))).rejects.toThrow("Refused");
    expect(calls).toEqual([]);
  });
});
