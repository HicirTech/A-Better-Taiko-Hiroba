import type { Difficulty } from "@abth/core";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import type { ScoreView } from "../shared/session-port";
import { type ChartSource, DEFAULT_CHART_SOURCE } from "../shared/song-catalogue/chart-source";
import { LEVEL_DIFFICULTY } from "../shared/song-catalogue/genre-look";
import { DEFAULT_SHOWN } from "../shared/song-catalogue/shown-difficulty";
import { modalLookOf, touchOf } from "../story-kit/devices";
import { i18nOf, storyShareOf } from "../story-kit/env";
import { STORY_SCORES } from "../story-kit/scores";
import { storySong } from "../story-kit/songs";
import { found, press } from "../story-kit/steps";
import { STORY_LANE } from "../story-kit/story-pictures";
import { STORY_CHART_PORT } from "../story-kit/story-port";
import { touchDrag } from "../story-kit/touch";
import { SongDetails, type SongScores } from "./song-details";
import type { DetailsPage } from "./use-song-details";

interface Args {
  /** The stand-in song whose details open. */
  readonly songNo: string;
  /** The page they open on: the song from a search, the scores from a score. */
  readonly page: DetailsPage;
  /** Where the charts' pictures come from, as Settings chose it. */
  readonly chartSource: ChartSource;
  /** The chart they open on, as a score or a suggested chart asks. */
  readonly difficulty?: Difficulty;
  /** taiko.wiki's song list lacks the song. */
  readonly unlisted?: boolean;
  /** The song's name is long in every language the toolbar offers. */
  readonly longNames?: boolean;
  /** The song's scores are being read again. */
  readonly readingSong?: boolean;
  readonly onReadSong: SongScores["readSong"];
  readonly onClose: () => void;
}

const BRANCHED = STORY_SCORES.scores.find((score) => score.songNo === "1005");
/** A chart reads of scores have moved twice, its hits logged. */
const MOVED = STORY_SCORES.scores.find(
  ({ changes }) => changes[0]?.from.good !== null && changes.length > 1,
);
/** The details of a played chart, opened on its scores as a score row opens them. */
const onTheScoresOf = (score: ScoreView | undefined) => ({
  songNo: score?.songNo ?? "1001",
  page: "scores" as const,
  ...(score === undefined ? {} : { difficulty: LEVEL_DIFFICULTY[score.level] }),
});

const LONG_NAMES = {
  title: "太鼓の達人 メドレー 長い曲名の確かめ 夏の終わりに聴きたい百の歌謡曲 完全版 第二楽章",
  titleEn: "A Very Long Medley Of Summer Songs To Hear As The Season Ends, The Complete Edition",
  titleZh: "太鼓达人 长曲名的检查 夏天结束时想听的一百首歌谣 完全版 第二乐章",
  chineseNames: ["太鼓達人 長曲名的檢查 夏天結束時想聽的一百首歌謠 完全版 第二樂章"],
};

const songOf = (args: Args) =>
  args.longNames === true ? { ...storySong(args.songNo), ...LONG_NAMES } : storySong(args.songNo);

const meta = {
  title: "Dialogs/SongDetails",
  tags: ["songs"],
  parameters: { layout: "fullscreen" },
  render: (args, { globals }) => (
    <SongDetails
      opened={{ songNo: args.songNo, difficulty: args.difficulty ?? null, page: args.page }}
      song={args.unlisted === true ? null : songOf(args)}
      port={STORY_CHART_PORT}
      share={storyShareOf(touchOf(globals))}
      lane={STORY_LANE}
      touchFirst={touchOf(globals)}
      modalLook={modalLookOf(globals)}
      chartSource={args.chartSource}
      shownDifficulty={DEFAULT_SHOWN}
      scores={{
        view: STORY_SCORES,
        reading: args.readingSong === true,
        song:
          args.readingSong === true
            ? { songNo: args.songNo, songTitle: storySong(args.songNo).title }
            : null,
        failure: null,
        readSong: args.onReadSong,
      }}
      i18n={i18nOf(globals)}
      onClose={args.onClose}
    />
  ),
  args: {
    songNo: "1001",
    page: "song",
    chartSource: DEFAULT_CHART_SOURCE,
    onReadSong: fn(),
    onClose: fn(),
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A song's facts and charts, each with its density and picture; full screen on a phone. */
export const Song: Story = {};

/** Branched charts and an inner chart; the tempo changes halfway. */
export const BranchedWithAnInnerChart: Story = { args: { songNo: "1005" } };

/** Opens on the chart asked for, as a suggestion asks: Extreme, though an inner one exists. */
export const OpensOnTheChartAsked: Story = { args: { songNo: "1005", difficulty: "oni" } };

/** No chart file: taiko.wiki's pictures, with a note, and no density. */
export const NoChartFile: Story = { args: { songNo: "1003" } };

/** The chart file's notes differ from the game's count: drawn anyway, with a line under it. */
export const NotesDiffer: Story = { args: { songNo: "1006" } };

/** Settings ask for taiko.wiki's pictures in place of drawn ones. */
export const TaikoWikiPictures: Story = { args: { chartSource: "wiki" } };

/** Settings ask for charts drawn on the device from ESE's TJA. */
export const DrawnOnTheDevice: Story = { args: { chartSource: "tja" } };

/** Drawn on the device, with no chart file: taiko.wiki's pictures, with TJA Renderer's note. */
export const NoChartFileOnTheDevice: Story = { args: { songNo: "1003", chartSource: "tja" } };

/** Opened from a score: the chart's marks, counts and hits, and the song read again. */
export const Scores: Story = { args: onTheScoresOf(BRANCHED) };

export const ScoresReadingTheSong: Story = {
  args: { ...onTheScoresOf(BRANCHED), readingSong: true },
};

/** Its high score over time, a point chosen telling its date, marks and hits. */
export const ScoresOverTime: Story = { args: onTheScoresOf(MOVED) };

/** A chart not played: the scores page says so, and still reads the song again. */
export const ChartNotPlayed: Story = { args: { page: "scores", difficulty: "easy" } };

/** A name long in all four languages, as the toolbar's language shows it: one line in the head. */
export const LongNames: Story = { args: { longNames: true } };

/** A song taiko.wiki's list lacks: Hiroba's title, the charts played, and a note for the song. */
export const SongNotListed: Story = { args: { ...onTheScoresOf(BRANCHED), unlisted: true } };

/** The tab at the foot turns to the scores, the chart chosen held. */
export const TurnedByTheTab: Story = {
  play: async () => {
    await press("#song-details-tab-scores");
  },
};

/** On a touch screen a swipe left turns to the scores; a computer's mouse has the tabs. */
export const TurnedByASwipe: Story = {
  play: async () => {
    const content = await found("#song-details-content");
    touchDrag(content, { x: 300, y: 400 }, { x: 120, y: 410 }, { release: true });
  },
};
