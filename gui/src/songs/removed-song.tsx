import type { Translator } from "@abth/i18n";
import { type ReactNode, useState } from "react";

import { OperationSnackbar } from "../ui/operation-snackbar";
import { NameMark } from "./name-mark";

/** A song's name in its row, after a mark where Hiroba took the song off its lists. */
export function withRemovedMark(name: string, removed: boolean, i18n: Translator): ReactNode {
  return removed ? (
    <>
      <NameMark className="removed-mark" label={i18n.t("scores.removed")} i18n={i18n} />
      {name}
    </>
  ) : (
    name
  );
}

/** What a press on such a row says, at the window's foot, as the row opens nothing. */
export function useRemovedNote(id: string, i18n: Translator) {
  const [open, setOpen] = useState(false);
  return {
    tell: () => setOpen(true),
    note: (
      <OperationSnackbar
        id={id}
        open={open}
        message={i18n.t("scores.removedNote")}
        onClose={() => setOpen(false)}
      />
    ),
  };
}
