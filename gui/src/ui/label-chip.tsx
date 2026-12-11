import { Chip } from "@mui/material";
import type { ReactElement } from "react";

/** A chip's outline: the theme's main colour, or a neutral grey. */
export type ChipOutline = "primary" | "default";

/** A word or two naming what it stands by, outlined in the theme's colour or filled in another. */
export function LabelChip({
  id,
  label,
  icon,
  outline = "primary",
  fill,
}: {
  readonly id?: string | undefined;
  readonly label: string;
  readonly icon?: ReactElement | undefined;
  readonly outline?: ChipOutline | undefined;
  /** A colour of Hiroba's own, such as a genre's, with words that read on it. */
  readonly fill?: string | undefined;
}) {
  return fill === undefined ? (
    <Chip id={id} icon={icon} label={label} color={outline} variant="outlined" size="small" />
  ) : (
    <Chip
      id={id}
      icon={icon}
      label={label}
      size="small"
      sx={{ bgcolor: fill, color: (theme) => theme.palette.getContrastText(fill) }}
    />
  );
}
