import { type Difficulty, HIROBA_LANG, nameLanguage, numberedSong, shownName } from "@abth/core";
import type { Translator } from "@abth/i18n";
import { keyframes } from "@emotion/react";
import { Box, Tab, Tabs, type Theme, ToggleButton } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react";
import type { PictureLane } from "../pictures/picture-lane";
import type { SystemShare } from "../platform";
import type { ScoresState } from "../shared/scores/use-scores";
import type { ChartSource } from "../shared/song-catalogue/chart-source";
import {
  DIFFICULTY_COLOUR,
  DIFFICULTY_LABEL,
  DIFFICULTY_TEXT,
  LEVEL_DIFFICULTY,
} from "../shared/song-catalogue/genre-look";
import type { ShownDifficulty } from "../shared/song-catalogue/shown-difficulty";
import type { ListedSong } from "../shared/song-catalogue/use-song-catalogue";
import { LargeModal, type ModalLook } from "../ui/large-modal";
import { PullToRead } from "../ui/pull-to-read";
import { ReadAgainButton } from "../ui/read-again-button";
import { StatusNote } from "../ui/status-note";
import { usePagesSwipe } from "../ui/use-pages-swipe";
import type { ChartPort } from "./chart-port";
import { CourseIcon } from "./course-icon";
import { ScoreDetails } from "./score-details";
import { offeredCharts, openingChart } from "./song-facts";
import { SongPanel } from "./song-panel";
import type { DetailsKeeping, DetailsPage, OpenedSong } from "./use-song-details";
import { useSongReads } from "./use-song-reads";

// color-mix, as a chart's colour can be a light-dark() pair, which MUI's alpha() cannot read.
const chartButton = (difficulty: Difficulty) => {
  const colour = DIFFICULTY_COLOUR[difficulty];
  // Tight enough that five charts stand in one row on a phone 360 pixels wide.
  return {
    gap: 0.25,
    px: 0.375,
    py: 0.5,
    textTransform: "none",
    fontWeight: "fontWeightBold",
    color: "text.primary",
    borderColor: colour,
    bgcolor: `color-mix(in srgb, ${colour} 18%, transparent)`,
    "&:hover": { bgcolor: `color-mix(in srgb, ${colour} 30%, transparent)` },
    "&.Mui-selected, &.Mui-selected:hover": { bgcolor: colour, color: DIFFICULTY_TEXT },
  } as const;
};

const FROM_THE_RIGHT = keyframes`from { transform: translateX(100%); }`;
const FROM_THE_LEFT = keyframes`from { transform: translateX(-100%); }`;
// Clipped at the panel's edges, so a page that comes in slides under them.
const PAGES = { overflowX: "clip", mx: -3, px: 3 } as const;

/** What the scores page reads of the window's scores, and the read of one song it asks for. */
export type SongScores = Pick<ScoresState, "view" | "reading" | "song" | "failure" | "readSong">;

/** What a song's details draw with, the same on every page that opens them. */
export interface SongDetailsSetting {
  readonly port: ChartPort;
  /** The ways a chart picture opened full screen goes out by. */
  readonly share: SystemShare;
  /** Where the charts' difficulty icons, Hiroba's own, are read. */
  readonly lane: PictureLane;
  /** A touch screen: a pull reads again and a swipe turns pages, where a computer has buttons. */
  readonly touchFirst: boolean;
  readonly modalLook: ModalLook;
  /** Where its chart pictures come from, as Settings chose it when it opened. */
  readonly chartSource: ChartSource;
  /** The difficulty it opens on, where the song has a chart of it. */
  readonly shownDifficulty: ShownDifficulty;
  readonly scores: SongScores;
  readonly i18n: Translator;
  /** What the device keeps of the details left open; a page hands it to its `useSongDetails`. */
  readonly keeping?: DetailsKeeping | undefined;
}

export interface SongDetailsProps extends Omit<SongDetailsSetting, "keeping"> {
  /** The song opened, with the chart and the page it opens on; none shuts the details. */
  readonly opened: OpenedSong | null;
  /** The song list's entry for it; none for a song the list does not hold. */
  readonly song: ListedSong | null;
  readonly onClose: () => void;
  /** Told the chart and page the details are on, as they open and as either turns. */
  readonly onShown?: ((now: OpenedSong) => void) | undefined;
}

/** A song's details: the song and the player's scores on it, one chart chosen for both. */
export function SongDetails({ opened, song, onClose, ...setting }: SongDetailsProps) {
  // Kept while the modal slides away, so it does not go blank on its way, then dropped, so the
  // song opens afresh; stepping aside for the pipelines page keeps it.
  const [last, setLast] = useState(opened === null ? null : { opened, song });
  if (opened !== null && (opened !== last?.opened || song !== last.song)) {
    setLast({ opened, song });
  }
  return last === null ? null : (
    <DetailsBody
      key={`${last.opened.songNo}/${last.opened.difficulty}/${last.opened.page}`}
      {...setting}
      open={opened !== null}
      opened={last.opened}
      song={last.song}
      onClose={onClose}
      onExited={() => {
        if (opened === null) {
          setLast(null);
        }
      }}
    />
  );
}

// Its own component, so each song opens on the chart and the page it was opened for.
function DetailsBody({
  open,
  opened,
  song,
  port,
  share,
  lane,
  touchFirst,
  modalLook,
  chartSource,
  shownDifficulty,
  scores,
  i18n,
  onClose,
  onShown,
  onExited,
}: Omit<SongDetailsProps, "opened" | "song"> & {
  readonly open: boolean;
  readonly opened: OpenedSong;
  readonly song: ListedSong | null;
  readonly onExited: () => void;
}) {
  const { t, locale } = i18n;
  const { songNo } = opened;
  const content = useRef<HTMLDivElement>(null);
  const played = useMemo(
    () => (scores.view?.scores ?? []).filter((one) => one.songNo === songNo),
    [scores.view, songNo],
  );
  const charts = offeredCharts(
    song?.levels ?? null,
    played.map(({ level }) => LEVEL_DIFFICULTY[level]),
  );
  const [chart, setChart] = useState(() =>
    openingChart(
      charts.map(({ difficulty }) => difficulty),
      shownDifficulty,
      opened.difficulty,
    ),
  );
  const [page, setPage] = useState(opened.page);
  const [seen, setSeen] = useState<ReadonlySet<DetailsPage>>(() => new Set([opened.page]));
  const [turned, setTurned] = useState(false);
  useEffect(() => {
    if (open) {
      onShown?.({ songNo, difficulty: chart, page });
    }
  }, [open, songNo, chart, page, onShown]);
  const onSong = page === "song";
  const turn = (next: DetailsPage) => {
    if (next === page) {
      return;
    }
    setPage(next);
    setSeen((was) => new Set([...was, next]));
    setTurned(true);
    if (content.current !== null) {
      content.current.scrollTop = 0;
    }
  };
  usePagesSwipe({
    active: touchFirst && open && !modalLook.covered,
    onFirstPage: onSong,
    onTurn: () => turn(onSong ? "scores" : "song"),
  });
  const reads = useSongReads({
    port,
    songNo,
    song,
    chartSource,
    active: seen.has("song") && song !== null,
  });
  const [asked, setAsked] = useState(false);
  const readingSong = scores.song?.songNo === songNo;
  const songTitle = played[0]?.songTitle ?? song?.title ?? numberedSong(songNo);
  const readSong = () => {
    setAsked(true);
    void scores.readSong({ songNo, songTitle });
  };
  const name = song === null ? songTitle : shownName(song, locale);
  const slideIn = (from: typeof FROM_THE_LEFT) =>
    turned && !modalLook.reducedMotion
      ? (theme: Theme) => ({
          animation: `${from} ${theme.transitions.duration.enteringScreen}ms ${theme.transitions.easing.easeOut}`,
        })
      : undefined;

  return (
    <LargeModal
      id="song-details"
      open={open}
      title={name}
      titleLang={song === null ? HIROBA_LANG : nameLanguage(song, name)}
      actions={
        onSong ? (
          song !== null && (
            <ReadAgainButton
              id="song-details-read-chart"
              label={t("details.readDensity")}
              canRead={!reads.busy}
              reading={reads.busy}
              onRead={() => void reads.readDensity(true)}
              onHeld={() => void reads.reloadSong()}
            />
          )
        ) : (
          <ReadAgainButton
            id="score-details-read-song"
            label={t("scores.readSong")}
            canRead={!scores.reading}
            reading={readingSong}
            onRead={readSong}
          />
        )
      }
      head={
        charts.length === 0 ? undefined : (
          <Box
            id="song-details-charts"
            role="group"
            aria-label={t("details.charts")}
            sx={{ display: "flex", flexWrap: "wrap", gap: 0.375 }}
          >
            {charts.map(({ difficulty, stars }, index) => {
              const label = t(DIFFICULTY_LABEL[difficulty]);
              return (
                <ToggleButton
                  key={difficulty}
                  id={`song-details-chart-${difficulty}`}
                  value={difficulty}
                  selected={difficulty === chart}
                  onChange={() => setChart(difficulty)}
                  aria-label={
                    stars === null ? label : t("song.level", { difficulty: label, level: stars })
                  }
                  sx={chartButton(difficulty)}
                >
                  <CourseIcon difficulty={difficulty} lane={lane} order={index} />
                  {stars !== null && t("picker.level", { level: stars })}
                </ToggleButton>
              );
            })}
          </Box>
        )
      }
      foot={
        <Tabs
          value={page}
          onChange={(_event, next: DetailsPage) => turn(next)}
          variant="fullWidth"
          slotProps={{ indicator: { sx: { top: 0 } } }}
          sx={{ borderTop: 1, borderColor: "divider" }}
        >
          <Tab
            id="song-details-tab-song"
            value="song"
            label={t("details.song")}
            aria-controls="song-details-song"
          />
          <Tab
            id="song-details-tab-scores"
            value="scores"
            label={t("nav.scores")}
            aria-controls="song-details-scores"
          />
        </Tabs>
      }
      pageLike
      turnsPages
      contentRef={content}
      touchFirst={touchFirst}
      modalLook={modalLook}
      i18n={i18n}
      onExited={onExited}
      onClose={onClose}
    >
      <PullToRead
        active={touchFirst && onSong && song !== null}
        canRead={!reads.busy}
        onRead={() => void reads.readDensity(true)}
        onHeld={() => void reads.reloadSong()}
        region={content}
        id="song-details-pull"
      />
      <PullToRead
        active={touchFirst && !onSong}
        canRead={!scores.reading}
        onRead={readSong}
        region={content}
        id="score-details-pull"
      />
      <Box sx={PAGES}>
        <Box
          role="tabpanel"
          id="song-details-song"
          aria-labelledby="song-details-tab-song"
          hidden={!onSong}
          sx={slideIn(FROM_THE_LEFT)}
        >
          {seen.has("song") &&
            (song === null ? (
              <StatusNote id="song-details-not-listed">{t("details.notListed")}</StatusNote>
            ) : (
              <SongPanel
                song={song}
                chart={chart}
                reads={reads}
                port={port}
                share={share}
                touchFirst={touchFirst}
                modalLook={modalLook}
                i18n={i18n}
              />
            ))}
        </Box>
        <Box
          role="tabpanel"
          id="song-details-scores"
          aria-labelledby="song-details-tab-scores"
          hidden={onSong}
          sx={slideIn(FROM_THE_RIGHT)}
        >
          {seen.has("scores") && (
            <ScoreDetails
              score={played.find(({ level }) => LEVEL_DIFFICULTY[level] === chart) ?? null}
              lane={lane}
              readingSong={readingSong}
              failure={asked ? scores.failure : null}
              i18n={i18n}
            />
          )}
        </Box>
      </Box>
    </LargeModal>
  );
}
