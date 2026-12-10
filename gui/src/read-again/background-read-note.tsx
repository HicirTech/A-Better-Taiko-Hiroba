import type { Translator } from "@abth/i18n";
import { useEffect } from "react";

import { OperationSnackbar } from "../ui/operation-snackbar";
import { useOperationNote } from "../ui/use-operation-note";

/** Says at the window's foot that what the page draws from the device is being read again. */
export function BackgroundReadNote({
  reading,
  i18n,
}: {
  /** A read runs behind what the device kept, which the page draws meanwhile. */
  readonly reading: boolean;
  readonly i18n: Translator;
}) {
  const note = useOperationNote(reading || null);
  const { onClose } = note.snackbar;
  useEffect(() => {
    if (!reading) {
      onClose();
    }
  }, [reading, onClose]);
  if (note.said === null) {
    return null;
  }

  return (
    <OperationSnackbar
      id="background-read"
      {...note.snackbar}
      message={i18n.t("read.inTheBackground")}
    />
  );
}
