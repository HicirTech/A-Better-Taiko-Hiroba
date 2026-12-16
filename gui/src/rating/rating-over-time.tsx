import type { PlayerFigure } from "@abth/core";
import type { Translator } from "@abth/i18n";
import { Box } from "@mui/material";
import type { RatingFormats } from "../shared/rating-data/rating-formats";
import { SectionTitle } from "../ui/section-title";
import { LineChart } from "../ui/time-chart";
import type { RatingRecord } from "./rating-records";

const totalOf = (figures: readonly PlayerFigure[]) =>
  figures.find(({ figure }) => figure === "rating")?.value ?? 0;

/** The ratings to look back on as a line; none under two of them. */
export function RatingOverTime({
  records,
  place,
  onPick,
  formats,
  i18n,
}: {
  /** Oldest first. */
  readonly records: readonly RatingRecord[];
  /** The picked record's place among them, as the slider has it. */
  readonly place: number;
  readonly onPick: (place: number) => void;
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
        chosen={place}
        onChoose={onPick}
        figureAtChosen
      />
    </Box>
  );
}
