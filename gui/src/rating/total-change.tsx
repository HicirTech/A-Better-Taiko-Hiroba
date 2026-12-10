import type { Translator } from "@abth/i18n";
import { Typography, type TypographyProps } from "@mui/material";

import type { RatingFormats } from "../shared/rating-data/rating-formats";
import type { RecordComparison } from "./rating-records";

/** How far the rating moved since the record it is compared with. */
export function TotalChange({
  id,
  comparison,
  formats,
  variant,
  i18n,
}: {
  readonly id: string;
  readonly comparison: RecordComparison;
  readonly formats: RatingFormats;
  readonly variant: TypographyProps["variant"];
  readonly i18n: Translator;
}) {
  const by = comparison.changes.figures.rating ?? 0;
  return (
    <Typography
      id={id}
      component="p"
      variant={variant}
      color="textSecondary"
      sx={{ fontWeight: "fontWeightMedium" }}
    >
      {i18n.t("rating.since", {
        change: formats.change.format(by),
        time: i18n.dateTime(comparison.before.at),
      })}
    </Typography>
  );
}
