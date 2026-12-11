import { type ChartChange, type ChartRating, chartKey } from "@abth/core";
import type { PlainMessageKey, Translator } from "@abth/i18n";
import { Box } from "@mui/material";

import type { PictureLane } from "../pictures/picture-lane";
import { changeWords, type RatingFormats } from "../shared/rating-data/rating-formats";
import { listedOf } from "../shared/scores/score-order";
import type { ScoreView } from "../shared/session-port";
import type { SongCatalogue } from "../shared/song-catalogue/use-song-catalogue";
import { PlayRow } from "../songs/play-row";
import { textSize } from "../theme/app-theme";
import { LabelChip } from "../ui/label-chip";
import { SectionTitle } from "../ui/section-title";

const LIST = { listStyle: "none", m: 0, p: 0 } as const;
const ONE_COLUMN = { ...LIST, display: "flex", flexDirection: "column" } as const;
const FOUR_COLUMNS = {
  ...LIST,
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  columnGap: 2,
} as const;
// As wide as V2's widest constant line, "Const. 15.50", so a row reads the same in either rating.
const FIGURES_MIN_PX = 72;
// The widest mark and its gap: every row of a list with marks keeps it, so the rows stay in line.
const MARK_ROOM_PX = 56;
const FIGURES = {
  minWidth: FIGURES_MIN_PX,
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
  justifyContent: "center",
} as const;
const LEAD = {
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  gap: 0.5,
  "& .rating-figures": FIGURES,
  // A mark stands just left of its figure, in the figure's own line.
  "& .rating-value-line": { display: "flex", alignItems: "center", gap: 0.5, flexShrink: 0 },
  "& .rating-change": { display: "inline-flex", flexShrink: 0 },
  "& .rating-value": { typography: "figure" },
  "& .rating-meta": { color: "text.secondary", fontSize: textSize("caption"), lineHeight: 1.35 },
} as const;
const MARKED_LEAD = {
  ...LEAD,
  "& .rating-figures": { ...FIGURES, minWidth: FIGURES_MIN_PX + MARK_ROOM_PX },
} as const;

export interface RatedListProps {
  readonly id: string;
  readonly heading: PlainMessageKey;
  readonly charts: readonly ChartRating[];
  /** Each kept score by its chart's key. */
  readonly scoreOf: ReadonlyMap<string, ScoreView>;
  /** taiko.wiki's song list: the names in the player's language. */
  readonly catalogue: SongCatalogue;
  readonly lane: PictureLane;
  readonly formats: RatingFormats;
  readonly i18n: Translator;
  /** Four side by side, as Rating's snapshot is wide; a page lists one under another. */
  readonly columns?: 1 | 4;
  /** How each chart moved from the record before, by its key; none for a record with none. */
  readonly changes?: ReadonlyMap<string, ChartChange> | undefined;
  /** What a press on a chart's row opens; none leaves the rows to be read. */
  readonly onOpen?: ((chart: ChartRating) => void) | undefined;
}

/** Rated charts under their heading, each a row of its scores; none draws nothing. */
export function RatedList({
  id,
  heading,
  charts,
  scoreOf,
  catalogue,
  lane,
  formats,
  i18n,
  columns = 1,
  changes,
  onOpen,
}: RatedListProps) {
  const chipOf = (chart: ChartRating) => {
    const change = changes?.get(chartKey(chart));
    return change === undefined ? null : changeChip(change, formats, i18n.t);
  };
  const marked = charts.some((chart) => chipOf(chart) !== null);
  return (
    charts.length > 0 && (
      <Box component="section" aria-labelledby={`${id}-heading`}>
        <Box sx={{ px: 1 }}>
          <SectionTitle id={`${id}-heading`}>{i18n.t(heading)}</SectionTitle>
        </Box>
        <Box component="ul" id={id} sx={columns === 4 ? FOUR_COLUMNS : ONE_COLUMN}>
          {charts.map((chart, index) => {
            const score = scoreOf.get(chartKey(chart));
            return (
              score !== undefined && (
                <RatedRow
                  key={chartKey(chart)}
                  chart={chart}
                  score={score}
                  chip={chipOf(chart)}
                  marked={marked}
                  catalogue={catalogue}
                  lane={lane}
                  order={index}
                  formats={formats}
                  i18n={i18n}
                  onOpen={onOpen === undefined ? undefined : () => onOpen(chart)}
                />
              )
            );
          })}
        </Box>
      </Box>
    )
  );
}

/** The words a chart's move shows as, or none where it did not move. */
function changeChip(
  change: ChartChange,
  formats: RatingFormats,
  t: Translator["t"],
): string | null {
  if (change.kind === "cameIn") {
    return t("rating.cameIn");
  }
  if (change.kind === "wentOut") {
    return t("rating.wentOut");
  }
  return changeWords(formats, change.by);
}

/** A rated chart: its rating, constant and accuracy, then its row; a press opens its details. */
function RatedRow({
  chart,
  score,
  chip,
  marked,
  catalogue,
  lane,
  order,
  formats,
  i18n,
  onOpen,
}: {
  readonly chart: ChartRating;
  readonly score: ScoreView;
  /** The words of its move from the record before; none where it did not move. */
  readonly chip: string | null;
  /** Some row of its list has a mark, so this one keeps room for one too. */
  readonly marked: boolean;
  readonly catalogue: SongCatalogue;
  readonly lane: PictureLane;
  readonly order: number;
  readonly formats: RatingFormats;
  readonly i18n: Translator;
  readonly onOpen: (() => void) | undefined;
}) {
  const { t, locale } = i18n;
  const listed = listedOf(score, catalogue, locale);
  return (
    <PlayRow
      play={score}
      name={{ text: listed.name, lang: listed.nameLang }}
      genres={listed.genres}
      stars={listed.stars}
      lane={lane}
      order={order}
      i18n={i18n}
      onOpen={onOpen}
      removed={score.removed}
      data-song-no={score.songNo}
      data-level={score.level}
      lead={
        <Box component="span" className="rating-lead" sx={marked ? MARKED_LEAD : LEAD}>
          <span className="rating-figures">
            <span className="rating-value-line">
              {chip !== null && (
                <span className="rating-change" lang={i18n.locale}>
                  <LabelChip label={chip} outline="default" />
                </span>
              )}
              <span className="rating-value">{formats.figure.format(chart.figures.rating)}</span>
            </span>
            <span className="rating-meta">
              {t("rating.constant", { value: formats.constant.format(chart.constant) })}
            </span>
            <span className="rating-meta">
              {t("rating.accuracy", { value: formats.figure.format(chart.accuracy * 100) })}
            </span>
          </span>
        </Box>
      }
    />
  );
}
