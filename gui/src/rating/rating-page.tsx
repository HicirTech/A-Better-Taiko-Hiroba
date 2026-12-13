import {
  type ChartRating,
  COUNTED,
  chartKey,
  type PlayerRating,
  ratePlayer,
  ratingChanges,
} from "@abth/core";
import type { PlainMessageKey, Translator } from "@abth/i18n";
import { Box, Stack, Typography } from "@mui/material";
import { useDeferredValue, useMemo, useState } from "react";
import type { PictureLane } from "../pictures/picture-lane";
import type { SystemShare } from "../platform";
import { changeWords, ratingFormats } from "../shared/rating-data/rating-formats";
import { NONE_RATED, RATING_SYSTEMS } from "../shared/rating-data/rating-systems";
import { listedOf } from "../shared/scores/score-order";
import type { ScoresState } from "../shared/scores/use-scores";
import type { ProfileView } from "../shared/session-port";
import type { SongCatalogue } from "../shared/song-catalogue/use-song-catalogue";
import { SnapshotButton } from "../snapshots/snapshot-button";
import { useRemovedNote } from "../songs/removed-song";
import { ScoreDetails } from "../songs/score-details";
import { ChoiceToggles } from "../ui/choice-toggles";
import { FrameTop, PAGE_HEIGHT } from "../ui/frame-top";
import type { ModalLook } from "../ui/large-modal";
import { LoadFailed, ReadFailureAlert } from "../ui/read-failure-alert";
import { StatusNote } from "../ui/status-note";
import { RatedList } from "./rated-list";
import { RATING_SYSTEM_SHORT, ratingAndSkills } from "./rating-figures";
import { RatingOverTime } from "./rating-over-time";
import { RatingRadar } from "./rating-radar";
import { playsAt, type RatingRecord, type RecordComparison, ratingRecords } from "./rating-records";
import { RatingSnapshot } from "./rating-snapshot";
import { RecordPicker } from "./record-picker";
import { TotalChange } from "./total-change";
import type { RatingDataState } from "./use-rating-data";

/** A record against the one before it; none for the first. */
function comparisonAt(records: readonly RatingRecord[], at: number): RecordComparison | null {
  const record = records[at];
  const before = records[at - 1];
  return record === undefined || before === undefined
    ? null
    : { before, changes: ratingChanges(before, record) };
}

const AT_THE_END = { display: "flex", justifyContent: "flex-end" } as const;
// One width for the total and the words under it, whichever record they tell: the radar stays put.
const TOTAL_PX = 240;

/** The player's rating and skills from the kept scores, and the charts behind them. */
export function RatingPage({
  scores,
  ratingData,
  catalogue,
  lane,
  profile,
  share,
  wide,
  touchFirst,
  modalLook,
  i18n,
}: {
  readonly scores: ScoresState;
  readonly ratingData: RatingDataState;
  /** taiko.wiki's song list: the names in the player's language. */
  readonly catalogue: SongCatalogue;
  readonly lane: PictureLane;
  /** The player my page was read for: a picture to share stands on their plate. */
  readonly profile: ProfileView | null;
  readonly share: SystemShare;
  /** The window is wide enough for the side panel. */
  readonly wide: boolean;
  /** A touch screen: a pull reads. */
  readonly touchFirst: boolean;
  readonly modalLook: ModalLook;
  readonly i18n: Translator;
}) {
  const { t, locale } = i18n;
  const { view, reading, song, failure, readSong } = scores;
  const { data, system, history } = ratingData;
  const [opened, setOpened] = useState<string | null>(null);
  // The picked record's time; none follows the newest.
  const [picked, setPicked] = useState<string | null>(null);
  const removedNote = useRemovedNote("rating-removed-note", i18n);
  const formats = useMemo(() => ratingFormats(locale, system), [locale, system]);
  const rated = useMemo(
    () => (view === null || data === null ? null : ratePlayer(view.scores, data)),
    [view, data],
  );
  const scoreOf = useMemo(
    () => new Map((view?.scores ?? []).map((score) => [chartKey(score), score])),
    [view],
  );
  const records = useMemo(
    () =>
      view === null || data === null || rated === null || rated.charts.length === 0
        ? []
        : ratingRecords(history, view, data, rated),
    [history, view, data, rated],
  );
  const pick = (next: number) =>
    setPicked(next === records.length - 1 ? null : (records[next]?.at ?? null));
  const pickedPlace = records.findIndex(({ at }) => at === picked);
  const place = pickedPlace === -1 ? records.length - 1 : pickedPlace;
  // The slider moves at once; the page follows as it can.
  const deferredPlace = useDeferredValue(place);
  const shownPlace = Math.min(deferredPlace, records.length - 1);
  const isNewest = shownPlace === records.length - 1;
  const record = records[shownPlace];
  const shown: PlayerRating | null =
    isNewest || record === undefined ? rated : { system, ...record };
  const shownScores = useMemo(
    () => (isNewest || record === undefined ? scoreOf : playsAt(record, scoreOf)),
    [isNewest, record, scoreOf],
  );
  const comparison = useMemo(() => comparisonAt(records, shownPlace), [records, shownPlace]);
  // The picture is always the newest record, whichever the slider has picked.
  const newestComparison = useMemo(
    () => (isNewest ? comparison : comparisonAt(records, records.length - 1)),
    [isNewest, comparison, records],
  );

  const { total, skills } = ratingAndSkills(shown, t);
  const charts = shown?.charts ?? [];
  const openedScore = opened === null ? undefined : scoreOf.get(opened);
  const settled = view !== null && !reading && failure === null;
  // ISO times, so the newest is the greatest.
  const readAt = (view?.scores ?? []).reduce(
    (newest, score) => (score.fetchedAt > newest ? score.fetchedAt : newest),
    "",
  );
  const list = (id: string, heading: PlainMessageKey, listed: readonly ChartRating[]) => (
    <RatedList
      id={id}
      heading={heading}
      charts={listed}
      scoreOf={shownScores}
      catalogue={catalogue}
      lane={lane}
      formats={formats}
      i18n={i18n}
      changes={comparison?.changes.charts}
      onOpen={(chart) =>
        scoreOf.get(chartKey(chart))?.removed === true
          ? removedNote.tell()
          : setOpened(chartKey(chart))
      }
    />
  );

  return (
    <>
      <FrameTop
        wide={wide}
        touchFirst={touchFirst}
        stays={false}
        // The share's room stays while there is nothing to share, so the switch keeps its place.
        end={
          rated !== null && profile !== null && rated.charts.length > 0 ? (
            <SnapshotButton
              id="rating-share"
              shows="abth-rating"
              share={share}
              lane={lane}
              i18n={i18n}
              snapshot={(snapshotLane) => (
                <RatingSnapshot
                  profile={profile}
                  rated={rated}
                  comparison={newestComparison}
                  scoreOf={scoreOf}
                  catalogue={catalogue}
                  lane={snapshotLane}
                  readAt={readAt}
                  i18n={i18n}
                />
              )}
            />
          ) : null
        }
      >
        <Box sx={AT_THE_END}>
          <ChoiceToggles
            id="rating-system"
            aria-label={t("rating.switch")}
            choices={RATING_SYSTEMS.map((one) => ({
              value: one,
              label: t(RATING_SYSTEM_SHORT[one]),
            }))}
            chosen={system}
            onChoose={(next) => {
              setPicked(null);
              ratingData.show(next);
            }}
          />
        </Box>
      </FrameTop>
      <Stack spacing={2} id="rating-page" sx={{ minHeight: PAGE_HEIGHT }}>
        {failure !== null && (
          <LoadFailed id="rating-scores-failure" failure={failure} i18n={i18n} />
        )}
        {ratingData.failure !== null && (
          <ReadFailureAlert
            id="rating-data-failure"
            message={t("rating.dataFailed")}
            code={ratingData.failure}
            i18n={i18n}
          />
        )}
        {settled && view.scores.length === 0 && (
          <StatusNote id="rating-empty" fill>
            {t(touchFirst ? "scores.emptyPull" : "scores.emptyReadAgain")}
          </StatusNote>
        )}
        {rated !== null && view !== null && view.scores.length > 0 && rated.charts.length === 0 && (
          <StatusNote id="rating-none" fill>
            {t(NONE_RATED[system])}
          </StatusNote>
        )}
        {total !== null && charts.length > 0 && (
          <Stack
            id="rating-summary"
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{ alignItems: "center", justifyContent: "center" }}
          >
            <Box sx={{ textAlign: "center", width: { xs: 1, sm: TOTAL_PX } }}>
              <Typography
                id="rating-total"
                component="p"
                variant="h3"
                sx={{ fontWeight: "fontWeightBold" }}
              >
                {formats.figure.format(total)}
              </Typography>
              {comparison !== null && (
                <TotalChange
                  id="rating-total-change"
                  comparison={comparison}
                  formats={formats}
                  variant="body2"
                  i18n={i18n}
                />
              )}
            </Box>
            <RatingRadar
              figures={skills}
              format={(value) => formats.figure.format(value)}
              before={
                comparison === null ? undefined : ratingAndSkills(comparison.before, t).skills
              }
              change={(by) => changeWords(formats, by)}
            />
          </Stack>
        )}
        <RatingOverTime
          records={records}
          place={place}
          onPick={pick}
          formats={formats}
          i18n={i18n}
        />
        {records.length > 1 && (
          <RecordPicker
            times={records.map(({ at }) => at)}
            place={place}
            onPick={pick}
            i18n={i18n}
          />
        )}
        {list("rating-best", "rating.best", charts.slice(0, COUNTED))}
        {list("rating-next", "rating.next", charts.slice(COUNTED, COUNTED * 2))}
        <ScoreDetails
          listed={openedScore === undefined ? null : listedOf(openedScore, catalogue, locale)}
          lane={lane}
          reading={reading}
          readingSong={song !== null && song.songNo === openedScore?.songNo}
          touchFirst={touchFirst}
          modalLook={modalLook}
          i18n={i18n}
          onReadSong={(score) => void readSong(score)}
          onClose={() => setOpened(null)}
        />
        {removedNote.note}
      </Stack>
    </>
  );
}
