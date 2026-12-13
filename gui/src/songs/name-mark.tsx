import type { Translator } from "@abth/i18n";
import { Box } from "@mui/material";

import { type ChipOutline, LabelChip } from "../ui/label-chip";

// The chip is taller than a name's line: `middle` would set it two pixels below the letters'.
const IN_THE_LINE = { display: "inline-flex", verticalAlign: "top", mr: 0.5 } as const;

/** A chip before a song's name in its row, in the app's language rather than the name's. */
export function NameMark({
  className,
  label,
  outline,
  i18n,
}: {
  readonly className: string;
  readonly label: string;
  readonly outline?: ChipOutline | undefined;
  readonly i18n: Translator;
}) {
  return (
    <Box component="span" className={className} lang={i18n.locale} sx={IN_THE_LINE}>
      <LabelChip label={label} outline={outline} />
    </Box>
  );
}
