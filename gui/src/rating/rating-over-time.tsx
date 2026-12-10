import type { PlayerFigure } from "@abth/core";
import type { Translator } from "@abth/i18n";
import { Box, Typography } from "@mui/material";
import type { RatingFormats } from "../shared/rating-data/rating-formats";
import { SectionTitle } from "../ui/section-title";
import { LineChart } from "../ui/time-chart";
import { ratingAndSkills } from "./rating-figures";
import type { RatingRecord } from "./rating-records";

const totalOf = (figures: readonly PlayerFigure[]) =>
  figures.find(({ figure }) => figure === "rating")?.value ?? 0;

/** The ratings to look back on as a line; none under two of them. */
export function RatingOverTime({
  records,
  formats,
  i18n,
}: {
  /** Oldest first. */
  readonly records: readonly RatingRecord[];
  readonly formats: RatingFormats;
  readonly i18n: Translator;
}) {
  const { t, date } = i18n;
  if (records.length < 2) {
    return null;
  }
  const format = (value: number) => formats.figure.format(value);
  return (
    <Box id="rating-over-time" sx={{ px: 1 }}>
      <SectionTitle>{t("rating.overTime")}</SectionTitle>
      <LineChart
        id="rating-line"
        label={t("rating.overTime")}
        points={records.map(({ at, figures, estimated }) => ({
          at: Date.parse(at),
          value: totalOf(figures),
          estimated,
        }))}
        format={format}
        dateOf={date}
        readout={(place) => {
          const point = records[place];
          return point === undefined ? null : (
            <>
              <Typography>{format(totalOf(point.figures))}</Typography>
              <Typography variant="body2" color="textSecondary">
                {ratingAndSkills(point, t)
                  .skills.map(({ name, value }) => `${name} ${format(value)}`)
                  .join(" · ")}
              </Typography>
            </>
          );
        }}
      />
    </Box>
  );
}
