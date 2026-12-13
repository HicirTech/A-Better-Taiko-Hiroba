import type { PlainMessageKey, Translator } from "@abth/i18n";
import { Portal } from "@mui/material";
import { useState } from "react";

import type { PictureWay, SystemShare } from "../platform";
import { OperationSnackbar } from "./operation-snackbar";
import { useOperationNote } from "./use-operation-note";

/** The words of each way a picture goes out by. */
export const WAY_LABEL = {
  share: "snapshot.share",
  copy: "snapshot.copy",
  save: "snapshot.save",
} as const satisfies Record<PictureWay, PlainMessageKey>;
/** What the foot of the window says once a way is done; a share sheet says it for itself. */
const DONE: Readonly<Record<PictureWay, PlainMessageKey | null>> = {
  share: null,
  copy: "snapshot.copied",
  save: "snapshot.saved",
};

interface Said {
  /** How it ended, for the checks that read it: the way done, or `failed`. */
  readonly outcome: PictureWay | "failed";
  readonly message: PlainMessageKey;
}

const FAILED: Said = { outcome: "failed", message: "snapshot.failed" };

/** A picture handed out by `share`, and the note at the window's foot on how it ended. */
export function usePictureHand(share: SystemShare, id: string, i18n: Translator) {
  const [handing, setHanding] = useState(false);
  const note = useOperationNote<Said>();
  return {
    handing,
    /** Hands `picture` out by `way` under `name`; null is a picture that could not be made. */
    hand: (way: PictureWay, picture: Uint8Array | null, name: string) => {
      if (picture === null) {
        note.say(FAILED);
        return;
      }
      setHanding(true);
      share
        .hand(way, picture, name)
        .then((ended) => {
          const done = DONE[way];
          if (ended === "done" && done !== null) {
            note.say({ outcome: way, message: done });
          } else {
            note.clear();
          }
        })
        .catch(() => note.say(FAILED))
        .finally(() => setHanding(false));
    },
    note: note.said !== null && (
      // At the window's foot as a write's outcome is, wherever the button stands: a band moves
      // what it holds, a fixed note too.
      <Portal>
        <OperationSnackbar
          id={`${id}-outcome`}
          {...note.snackbar}
          outcome={note.said.outcome}
          message={i18n.t(note.said.message)}
        />
      </Portal>
    ),
  };
}
