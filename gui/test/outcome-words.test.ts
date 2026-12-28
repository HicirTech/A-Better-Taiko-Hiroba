import { describe, expect, test } from "bun:test";
import type { WriteKind, WriteSets } from "../src/shared/session-port";
import { outcomeWords } from "../src/shared/writes/outcome-words";
import type { Noticed } from "../src/shared/writes/write-ending";
import { START_SET } from "./hiroba-stand-in";

const KINDS: WriteKind[] = ["costume", "title", "name", "folder", "favoriteSong", "gameSettings"];
const SAVE = { answer: "json", code: 0, message: null, report: "path=/ajax/x status=200" } as const;
const MOVED = { ...START_SET, colorFace: 3 };

type AnyOutcome = Noticed<WriteSets[WriteKind]>;
// The words never look at the sets, so any kind takes any set here.
const wordsOf = (kind: WriteKind, outcome: AnyOutcome) => outcomeWords(kind, outcome);

const refused = (code: number, message: string | null): AnyOutcome => ({
  kind: "notApplied",
  before: START_SET,
  after: START_SET,
  reason: { kind: "refused", code, message },
  save: SAVE,
  cross: "off",
});

// What Hiroba's pages say where its answer brings no words (title.js, dialog.js and mydon.js).
const PAGE_WORDS: readonly [kind: WriteKind, code: number, words: string][] = [
  ["title", 1, "称号が選択されていません。"],
  ["title", 5, "選択した称号は獲得していません。"],
  ["title", 6, "エラーが発生しました。もう一度選択してください。"],
  ["name", 2, "変更に失敗しました。"],
  ["favoriteSong", 1, "この曲はまだ開放されていないため、設定できません。"],
  ["favoriteSong", 2, "楽曲が公開されていません。"],
];

describe("outcomeWords", () => {
  test.each(KINDS)(
    "tells a %s change saved as something else from one Hiroba moved on from",
    (kind) => {
      expect(
        wordsOf(kind, {
          kind: "diverged",
          before: START_SET,
          expectedAfter: MOVED,
          after: START_SET,
          save: SAVE,
          cross: "off",
        }),
      ).toEqual({ message: "write.end.different" });
      expect(wordsOf(kind, { kind: "changedSincePreview", current: MOVED })).toEqual({
        message: "write.end.changedElsewhere",
      });
    },
  );

  test("puts Hiroba's own words for a refusal in the failure", () => {
    expect(wordsOf("name", refused(1, "不適切です"))).toEqual({
      hirobas: "不適切です",
    });
  });

  test.each(PAGE_WORDS)(
    "gives a %s refusal %d with no words its page's sentence",
    (kind, code, words) => {
      expect(wordsOf(kind, refused(code, null))).toEqual({ hirobas: words });
    },
  );

  test("says a refusal its page has no sentence for was not saved", () => {
    expect(wordsOf("costume", refused(3, null))).toEqual({ message: "write.end.notSaved" });
    expect(wordsOf("title", refused(2, null))).toEqual({ message: "write.end.notSaved" });
  });

  test("says a save the game server never heard of is kept on Hiroba", () => {
    for (const kind of ["title", "name"] as const) {
      expect(
        wordsOf(kind, {
          kind: "appliedNotSynced",
          before: START_SET,
          after: MOVED,
          save: SAVE,
          cross: "off",
        }),
      ).toEqual({ message: "write.end.notInGame" });
    }
  });

  test("gives a confirmation the app does not give the question Hiroba's page asks", () => {
    expect(wordsOf("costume", { kind: "needsConfirmation" })).toEqual({
      hirobas:
        "これにきせかえますか？ ※組合せできない称号やきせかえが含まれています。OKするとあたらしく選んだもの以外は外れます。",
    });
    expect(wordsOf("title", { kind: "needsConfirmation" })).toEqual({
      hirobas:
        "この称号に設定しますカッ？ ※組合せできない称号やきせかえが含まれています。OKするとあたらしく選んだもの以外は外れます。",
    });
  });

  const sent = { before: START_SET, expectedAfter: MOVED, save: SAVE } as const;
  const notApplied = (
    kind: "unchanged" | "stale" | "siteMaintenance" | "noAnswer",
  ): AnyOutcome => ({
    kind: "notApplied",
    before: START_SET,
    after: START_SET,
    reason: { kind },
    save: SAVE,
    cross: "off",
  });
  const endings: readonly [message: string, outcome: AnyOutcome][] = [
    ["write.end.maintenance", { kind: "maintenance" }],
    ["write.end.maintenance", notApplied("siteMaintenance")],
    ["write.end.notSent", { kind: "readFailed", failure: { kind: "unreachable" } }],
    ["write.end.notSent", { kind: "sessionGone", writeMayHaveHappened: false }],
    ["write.end.notSent", { kind: "invalidTarget", field: "costume1" }],
    [
      "write.end.notSent",
      { kind: "stoppedBeforeWrite", reason: "precheckRejected", code: "status=403" },
    ],
    [
      "write.end.notSent",
      { kind: "notStaged", before: START_SET, staged: START_SET, expectedAfter: MOVED },
    ],
    ["write.end.notSent", { kind: "busy" }],
    ["write.end.notSent", { kind: "notSignedIn" }],
    ["write.end.notSaved", notApplied("unchanged")],
    ["write.end.notSaved", notApplied("stale")],
    ["write.end.notSaved", notApplied("noAnswer")],
    ["write.end.unknown", { kind: "sessionGone", writeMayHaveHappened: true, ...sent }],
    ["write.end.unknown", { kind: "outcomeUnknown", ...sent, failure: { kind: "unreachable" } }],
    ["write.end.unknown", { kind: "interrupted" }],
  ];
  test.each(endings)("says %s for %j", (message, outcome) => {
    for (const kind of KINDS) {
      expect(wordsOf(kind, outcome)).toEqual({ message: message as never });
    }
  });
});
