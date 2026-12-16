import { err, numberedSong } from "@abth/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { KEPT_PAGE_PROFILE } from "../story-kit/profile";
import { STORY_SCORES } from "../story-kit/scores";
import { appOn, readAgain } from "../story-kit/story-app";
import { neverAnswers } from "../story-kit/story-port";

const meta = {
  title: "Pages/Scores/ScoresPage",
  tags: ["scores"],
  parameters: { layout: "fullscreen" },
  render: appOn("scores"),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every played chart, narrowed and sorted by the chips over them; a chart opens its details. */
export const InTheWindow: Story = {};

/** No score kept yet: how to read them. */
export const NothingKept: Story = {
  render: appOn("scores", {
    scores: () => Promise.resolve({ scores: [], unread: 0, songs: [] }),
  }),
};

/** Opened again: the scores the device keeps at once, while my page is read behind them. */
export const OpenedAgain: Story = {
  render: appOn("scores", {
    readProfile: neverAnswers,
    keptProfile: () => Promise.resolve(KEPT_PAGE_PROFILE),
  }),
};

/** A read that stopped at a chart's details. */
export const ReadFailed: Story = {
  render: appOn("scores", {
    readScores: () =>
      Promise.resolve(
        err({
          kind: "unexpectedPage",
          detail: "path=/score_detail.php status=200",
          at: { kind: "detail", songNo: "1005", songTitle: "約束の向こう側", level: 4 },
        }),
      ),
  }),
  play: readAgain,
};

/** Charts the lists named that a read has yet to detail. */
export const SomeUnread: Story = {
  render: appOn("scores", { scores: () => Promise.resolve({ ...STORY_SCORES, unread: 12 }) }),
};

/** A song off Hiroba's lists, played lately: its row marked and first, opening nothing. */
export const ARemovedSong: Story = {
  render: appOn("scores", {
    scores: () =>
      Promise.resolve({
        ...STORY_SCORES,
        scores: [
          ...STORY_SCORES.scores,
          ...STORY_SCORES.scores
            .filter(({ level }) => level === 4)
            .slice(0, 1)
            .map((score) => ({
              ...score,
              songNo: "660",
              songTitle: numberedSong("660"),
              genre: null,
              genres: [],
              removed: true,
            })),
        ],
      }),
  }),
};
