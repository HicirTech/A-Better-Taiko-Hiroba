import type { Translator } from "@abth/i18n";
import { Box, Stack, Typography } from "@mui/material";
import { HirobaIcon } from "../pictures/hiroba-icon";
import type { PictureLane } from "../pictures/picture-lane";
import type { ScoresFailure, ScoreView } from "../shared/session-port";
import { LoadFailed } from "../ui/read-failure-alert";
import { SubsectionTitle } from "../ui/section-title";
import { SHUT_LOOK } from "../ui/shut-look";
import { StatusNote } from "../ui/status-note";
import { CROWN_KEY, CROWN_RATIO, PlayMarks } from "./play-marks";
import { ScoreOverTime } from "./score-over-time";

const SECTION_MARK_PX = 18;
const FACTS = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(9rem, 1fr))",
  gap: 1,
  m: 0,
  p: 0,
  listStyle: "none",
  "& > li": { display: "flex", justifyContent: "space-between", gap: 1 },
  "& .fact-name": { color: "text.secondary" },
} as const;
const ROW = { display: "flex", alignItems: "center", gap: 1 } as const;

/** The scores page of a song's details: the chosen chart's, as Hiroba's detail page has them. */
export function ScoreDetails({
  score,
  lane,
  readingSong,
  failure,
  i18n,
}: {
  /** The chosen chart's kept score; none for a chart not played. */
  readonly score: ScoreView | null;
  readonly lane: PictureLane;
  /** The song's scores are being read again, so these wait. */
  readonly readingSong: boolean;
  /** A read of the song asked for here, which failed. */
  readonly failure: ScoresFailure | null;
  readonly i18n: Translator;
}) {
  return (
    <Stack spacing={2.5}>
      {failure !== null && <LoadFailed id="score-details-failure" failure={failure} i18n={i18n} />}
      {score === null ? (
        <StatusNote id="score-details-not-played">{i18n.t("details.notPlayed")}</StatusNote>
      ) : (
        <ChartFacts score={score} lane={lane} readingSong={readingSong} i18n={i18n} />
      )}
    </Stack>
  );
}

function ChartFacts({
  score,
  lane,
  readingSong,
  i18n,
}: {
  readonly score: ScoreView;
  readonly lane: PictureLane;
  readonly readingSong: boolean;
  readonly i18n: Translator;
}) {
  const { t, number, dateTime } = i18n;
  const { record } = score;
  const fact = (id: string, label: string, value: number | null) => (
    <li id={id}>
      <span className="fact-name">{label}</span>
      <span>{value === null ? "—" : number(value)}</span>
    </li>
  );
  return (
    <Stack spacing={2.5} inert={readingSong} sx={SHUT_LOOK(readingSong)}>
      <Box sx={{ ...ROW, flexWrap: "wrap" }}>
        <Typography id="score-details-ranking" color="textSecondary">
          {t("scores.ranking")} ·{" "}
          {score.ranking === null
            ? t("scores.noPlace")
            : t("scores.place", { place: number(score.ranking) })}
        </Typography>
        <Box id="score-details-marks" sx={{ ...ROW, gap: 0.5, ml: "auto" }}>
          <PlayMarks play={score} lane={lane} order={0} i18n={i18n} />
        </Box>
      </Box>

      <Box component="ul" id="score-details-score" sx={FACTS}>
        {fact("score-details-high-score", t("scores.sort.score"), record.highScore)}
        {fact("score-details-max-combo", t("history.combo"), record.maxCombo)}
      </Box>

      <Box component="ul" id="score-details-hits" sx={FACTS}>
        {fact("score-details-good", t("history.good"), record.good)}
        {fact("score-details-ok", t("history.ok"), record.ok)}
        {fact("score-details-bad", t("history.bad"), record.bad)}
        {fact("score-details-roll", t("history.roll"), record.drumroll)}
      </Box>

      <Box component="ul" id="score-details-counts" sx={FACTS}>
        {fact("score-details-plays", t("scores.plays"), record.stageCount)}
        {fact("score-details-clears", t("scores.clears"), record.clearCount)}
        {fact("score-details-full-combos", t("scores.fullCombos"), record.fullComboCount)}
        {fact("score-details-donderfuls", t("scores.donderfuls"), record.donderfulComboCount)}
      </Box>

      <ScoreOverTime score={score} lane={lane} i18n={i18n} />

      {score.sections.length > 0 && (
        <Box>
          <SubsectionTitle>{t("scores.sections")}</SubsectionTitle>
          <Stack component="ol" id="score-details-sections" spacing={1} sx={{ m: 0, p: 0 }}>
            {score.sections.map((section, index) => (
              <Box
                // biome-ignore lint/suspicious/noArrayIndexKey: a section is its place
                key={index}
                component="li"
                className="score-section"
                sx={{ listStyle: "none" }}
              >
                <Box sx={{ ...ROW, minHeight: SECTION_MARK_PX }}>
                  <Typography>{t("scores.section", { number: index + 1 })}</Typography>
                  <Box className="section-crown" sx={{ ml: "auto", display: "flex" }}>
                    {section.crown !== "none" && section.crown !== "played" && (
                      <HirobaIcon
                        want={{ kind: "crownIcon", crown: section.crown }}
                        width={Math.round(SECTION_MARK_PX * CROWN_RATIO)}
                        height={SECTION_MARK_PX}
                        label={t(CROWN_KEY[section.crown])}
                        lane={lane}
                        order={1}
                      />
                    )}
                  </Box>
                </Box>
                <Box sx={{ ...ROW, alignItems: "baseline" }}>
                  <Typography variant="body2" color="textSecondary">
                    {[
                      `${t("history.good")} ${number(section.good)}`,
                      `${t("history.ok")} ${number(section.ok)}`,
                      `${t("history.bad")} ${number(section.bad)}`,
                      `${t("history.roll")} ${number(section.drumroll)}`,
                    ].join(" · ")}
                  </Typography>
                  <Typography className="section-score" sx={{ ml: "auto" }}>
                    {number(section.score)}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Stack>
        </Box>
      )}

      <Typography id="score-details-read-at" variant="body2" color="textSecondary">
        {t("scores.readAt", { time: dateTime(score.fetchedAt) })}
      </Typography>
    </Stack>
  );
}
