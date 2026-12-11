import { sameCostume } from "@abth/core";
import type { PlainMessageKey } from "@abth/i18n";
import { useCallback, useEffect, useReducer } from "react";

import type { PictureLane } from "../pictures/picture-lane";
import type { ColourPart, SlotPart } from "../shared/costume-parts";
import { FAILURE_MESSAGE, SESSION_GONE } from "../shared/read-failure-message";
import { afterRefresh } from "../shared/reads/after-refresh";
import { showsKept } from "../shared/reads/kept-read";
import type { ReadStatus } from "../shared/reads/read-run";
import { useReadRun } from "../shared/reads/use-read-run";
import {
  type CostumeHistoryEntry,
  changedOnHiroba,
  type HirobaSessionPort,
  type ReadFailure,
  type WriteOutcomeView,
} from "../shared/session-port";
import { useKeptHistory } from "../shared/use-kept-history";
import { useWriteSession } from "../shared/writes/use-write-session";
import { endSessionIfGone } from "../shared/writes/write-ending";
import {
  canReadEditorAgain,
  type EditorStep,
  isWriting,
  previewSetOf,
  reduceEditor,
  UNREAD,
} from "./costume-editor-state";
import type { PreviewState } from "./costume-preview";
import { useCostumePreview } from "./costume-preview-box";
import { KEPT_COSTUME_EDITOR } from "./kept-costume-editor";

export interface CostumeEditorOptions {
  readonly port: HirobaSessionPort;
  readonly lane: PictureLane;
  /** The Costume page is shown, signed in: the only time Hiroba is asked for the set's picture. */
  readonly shown: boolean;
  readonly onSessionGone: (notice: PlainMessageKey) => void;
}

export interface CostumeEditor {
  readonly step: EditorStep;
  readonly preview: PreviewState;
  /** The player's earlier costumes, newest first; from the platform, never Hiroba. */
  readonly history: readonly CostumeHistoryEntry[];
  /** Where the read of the editor stands. */
  readonly status: ReadStatus<ReadFailure, never>;
  readonly reading: boolean;
  readonly writing: boolean;
  readonly canRead: boolean;
  /** What it shows is the editor as an earlier launch read it. */
  readonly kept: boolean;
  /** Reads the editor, after Hiroba's own refresh when `refreshFirst`. */
  read(refreshFirst?: boolean): Promise<void>;
  /** Drops everything of the editor, its picture included, when a session ends or begins. */
  forget(): void;
  pickColour(part: ColourPart, id: number): void;
  pickItem(part: SlotPart, id: number): void;
  /** Puts a set from the history in the draft, with its picture shown at once if it has one. */
  pickHistory(entry: CostumeHistoryEntry): void;
  /** Puts the draft back to the set as read. */
  reset(): void;
  /** Drops the draft and the last write's notice when the page is left; what was read stays. */
  dropEdits(): void;
  /** Drops the last write's notice once the window has said it. */
  closeNotice(): void;
  save(): Promise<void>;
}

export function useCostumeEditor({
  port,
  lane,
  shown,
  onSessionGone,
}: CostumeEditorOptions): CostumeEditor {
  const [step, dispatch] = useReducer(reduceEditor, UNREAD);
  const {
    preview,
    reset: resetPreview,
    keep: keepPreview,
  } = useCostumePreview(port, previewSetOf(step), shown);
  const session = useWriteSession(lane);
  const readHistory = useCallback(() => port.costumeHistory(), [port]);
  const { history, refreshHistory, clearHistory } = useKeptHistory(readHistory, session.generation);
  const [reads, status] = useReadRun<ReadFailure>({
    callFailed: { kind: "callFailed" },
    endsTheSession: (failure) => SESSION_GONE.has(failure.kind),
    onSessionEnded: (failure) => {
      forget();
      onSessionGone(FAILURE_MESSAGE[failure.kind]);
    },
  });

  const forget = useCallback(() => {
    session.bump();
    reads.forget();
    KEPT_COSTUME_EDITOR.forget();
    dispatch({ type: "forget" });
    clearHistory();
    resetPreview();
  }, [session, reads, clearHistory, resetPreview]);
  // Each editor Hiroba gives, read or written back, is kept for the next launch to show at once.
  const lastRead = step.name === "editing" ? step.editor : null;
  useEffect(() => {
    if (lastRead !== null) {
      KEPT_COSTUME_EDITOR.keep(lastRead);
    }
  }, [lastRead]);

  const dropEdits = useCallback(() => {
    reads.settle();
    dispatch({ type: "editsDropped" });
  }, [reads]);

  const unread = step.name === "unread";
  const mayRead = unread || canReadEditorAgain(step);
  const read = useCallback(
    async (refreshFirst?: boolean) => {
      // One read at a time, also under StrictMode's double effects, which would ask Hiroba twice.
      if (!mayRead || session.writing() || reads.status().phase === "reading") {
        return;
      }

      // A thumbnail that did not come last time is asked for again once, in this reading.
      lane.forgetFailures("costumeItem");
      dispatch({ type: "readStarted", kept: unread ? KEPT_COSTUME_EDITOR.load() : null });
      const open = () => port.openCostumeEditor();
      const result = await reads.run(() => (refreshFirst ? afterRefresh(port, open) : open()), {
        keep: (answer) => {
          dispatch({ type: "readEnded", result: answer });
          // Thumbnails asked for while only the kept read was drawn were refused: Hiroba offers
          // none before this read lands.
          if (answer.ok) {
            lane.forgetFailures("costumeItem");
          }
        },
      });
      if (result?.ok === true) {
        await refreshHistory();
      }
    },
    [unread, mayRead, session, reads, port, lane, refreshHistory],
  );

  const writeEnded = (outcome: WriteOutcomeView) => {
    dispatch({ type: "writeEnded", outcome });
    if (endSessionIfGone(outcome, forget, onSessionGone)) {
      return;
    }

    if (changedOnHiroba(outcome)) {
      lane.renew("myDon");
    }
    void refreshHistory();
  };

  const save = async () => {
    if (
      step.name !== "editing" ||
      sameCostume(step.editor.state, step.draft) ||
      session.writing()
    ) {
      return;
    }

    const { editor, draft } = step;
    dispatch({ type: "saveStarted" });
    const outcome = await session.send(() =>
      port.changeCostume({ expected: editor.state, target: draft }),
    );
    if (outcome !== null) {
      writeEnded(outcome);
    }
  };

  return {
    step,
    preview,
    history,
    status,
    reading: step.name === "loading",
    writing: isWriting(step),
    canRead: canReadEditorAgain(step),
    kept: showsKept(step),
    read,
    forget,
    pickColour: (part, id) => dispatch({ type: "pickedColour", part, id }),
    pickItem: (part, id) => dispatch({ type: "pickedItem", part, id }),
    pickHistory: (entry) => {
      if (entry.picture !== null) {
        keepPreview(entry.set, entry.picture);
      }
      dispatch({ type: "pickedHistory", set: entry.set });
    },
    reset: () => dispatch({ type: "reset" }),
    dropEdits,
    closeNotice: () => dispatch({ type: "noticeClosed" }),
    save,
  };
}
