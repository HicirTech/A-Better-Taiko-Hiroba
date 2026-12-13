import type { Translator } from "@abth/i18n";
import { Typography, type TypographyProps } from "@mui/material";

import { changeWords, type RatingFormats } from "../shared/rating-data/rating-formats";
import type { RecordComparison } from "./rating-records";

/** How far the rating moved since the record it is compared with. */
export function TotalChange({
  id,
  className,
  comparison,
  formats,
  variant,
  i18n,
}: {
  readonly id: string;
  readonly className?: string;
  readonly comparison: RecordComparison;
  readonly formats: RatingFormats;
  readonly variant: TypographyProps["variant"];
  readonly i18n: Translator;
}) {
  const change = changeWords(formats, comparison.changes.figures.rating ?? 0);
  const time = i18n.dateTime(comparison.before.at);
  return (
    <Typography
      id={id}
      className={className}
      component="p"
      variant={variant}
      color="textSecondary"
      sx={{ fontWeight: "fontWeightMedium" }}
    >
      {change === null
        ? i18n.t("rating.unchanged", { time })
        : i18n.t("rating.since", { change, time })}
    </Typography>
  );
}
