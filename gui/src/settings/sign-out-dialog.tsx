import type { Translator } from "@abth/i18n";

import { SimpleDialog } from "../ui/simple-dialog";

/** Asks before the player is signed out, saying what goes and what stays on the device. */
export function SignOutDialog({
  open,
  i18n,
  onAnswer,
}: {
  readonly open: boolean;
  readonly i18n: Translator;
  readonly onAnswer: (confirmed: boolean) => void;
}) {
  const { t } = i18n;
  return (
    <SimpleDialog
      id="sign-out-dialog"
      open={open}
      title={t("signOut.title")}
      message={t("signOut.body")}
      cancel={{ id: "sign-out-cancel", label: t("signOut.cancel") }}
      actions={[
        {
          id: "sign-out-confirm",
          label: t("signOut.action"),
          onClick: () => onAnswer(true),
        },
      ]}
      onClose={() => onAnswer(false)}
    />
  );
}
