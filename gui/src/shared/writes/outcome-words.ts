import type { PlainMessageKey } from "@abth/i18n";
import type { WriteKind, WriteSets } from "../session-port";
import type { Noticed } from "./write-ending";

// Hiroba's own words, never translated: what its pages say for refusal codes that come without
// words, from title.js, dialog.js and mydon.js.
const REFUSED_WORDS: Readonly<Record<WriteKind, Readonly<Partial<Record<number, string>>>>> = {
  costume: {},
  title: {
    1: "称号が選択されていません。",
    5: "選択した称号は獲得していません。",
    6: "エラーが発生しました。もう一度選択してください。",
  },
  name: { 2: "変更に失敗しました。" },
  folder: {},
  favoriteSong: {
    1: "この曲はまだ開放されていないため、設定できません。",
    2: "楽曲が公開されていません。",
  },
  gameSettings: {},
};

// The confirmations Hiroba's pre-checks ask, which this app does not give.
const CONFIRMATION_WORDS: Readonly<Partial<Record<WriteKind, string>>> = {
  costume:
    "これにきせかえますか？ ※組合せできない称号やきせかえが含まれています。OKするとあたらしく選んだもの以外は外れます。",
  title:
    "この称号に設定しますカッ？ ※組合せできない称号やきせかえが含まれています。OKするとあたらしく選んだもの以外は外れます。",
};

/** What a write's ending says: its own sentence, or that Hiroba refused, in Hiroba's words. */
export type OutcomeWords = { readonly message: EndingMessage } | { readonly hirobas: string };

type EndingMessage = Extract<PlainMessageKey, `write.end.${string}`>;

const say = (message: EndingMessage): OutcomeWords => ({ message });

/** Hiroba's words for a refusal, or that it did not save where it gives none. */
const refusal = (hirobas: string | null | undefined): OutcomeWords =>
  hirobas ? { hirobas } : say("write.end.notSaved");

export function outcomeWords<K extends WriteKind>(
  kind: K,
  outcome: Noticed<WriteSets[K]>,
): OutcomeWords {
  switch (outcome.kind) {
    case "maintenance":
      return say("write.end.maintenance");
    case "readFailed":
    case "stoppedBeforeWrite":
    case "notStaged":
    case "busy":
    case "invalidTarget":
    case "notSignedIn":
      return say("write.end.notSent");
    case "changedSincePreview":
      return say("write.end.changedElsewhere");
    case "needsConfirmation":
      return refusal(CONFIRMATION_WORDS[kind]);
    case "notApplied":
      if (outcome.reason.kind === "siteMaintenance") {
        return say("write.end.maintenance");
      }
      return outcome.reason.kind === "refused"
        ? refusal(outcome.reason.message ?? REFUSED_WORDS[kind][outcome.reason.code])
        : say("write.end.notSaved");
    case "appliedNotSynced":
      return say("write.end.notInGame");
    case "diverged":
      return say("write.end.different");
    case "sessionGone":
      return say(outcome.writeMayHaveHappened ? "write.end.unknown" : "write.end.notSent");
    case "outcomeUnknown":
    case "interrupted":
      return say("write.end.unknown");
  }
}
