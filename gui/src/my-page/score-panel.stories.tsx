import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { PictureAnswer } from "../pictures/picture-lane";
import type { ProfileView } from "../shared/session-port";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import { i18nOf } from "../story-kit/env";
import { STORY_CHANGE, STORY_CHANGE_SINCE, STORY_PROFILE } from "../story-kit/profile";
import { storyAnswer } from "../story-kit/story-pictures";
import { ScorePanel } from "./score-panel";

interface Args {
  readonly answer: PictureAnswer | undefined;
  /** What each count gained or lost today, at its top right. */
  readonly change: TodaysChange | null;
  readonly panel: ProfileView["panel"];
  readonly crowns: ProfileView["crowns"];
}

const meta = {
  title: "Pictures/ScorePanel",
  tags: ["my-page"],
  render: ({ answer, change, panel, crowns }, { globals }) => (
    <Box sx={{ width: 420 }}>
      <ScorePanel
        panel={panel}
        crowns={crowns}
        change={change}
        answer={answer}
        i18n={i18nOf(globals)}
        ref={null}
      />
    </Box>
  ),
  args: {
    answer: storyAnswer({ kind: "scorePanel" }),
    change: null,
    panel: STORY_PROFILE.panel,
    crowns: STORY_PROFILE.crowns,
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Hiroba's panel art with the counts written where Hiroba writes them. */
export const Shown: Story = {};

/** The counts over a stand-in while the art is on its way. */
export const OnItsWay: Story = { args: { answer: undefined } };

export const Failed: Story = { args: { answer: { failure: "scorePanel=notPng status=404" } } };

/** What today gained or lost, small at each count's top right, in a colour of its own. */
export const ChangedToday: Story = { args: { change: STORY_CHANGE } };

/** Four figures in every count and three in every change, more than a player has. */
export const ChangedWithLongCounts: Story = {
  args: {
    panel: {
      ...STORY_PROFILE.panel,
      ranks: { 2: 1234, 3: 1188, 4: 1076, 5: 1999, 6: 1520, 7: 1310, 8: 1101 },
    },
    crowns: { silver: 1523, gold: 1409, donderful: 1288 },
    change: {
      crowns: { silver: -123, gold: 456, donderful: 199 },
      ranks: { 2: 120, 3: -188, 4: 107, 5: 345, 6: -210, 7: 164, 8: 101 },
      since: null,
    },
  },
};

/** Counted from a read older than the day before, which the words under the panel name. */
export const ChangedSinceAnEarlierRead: Story = { args: { change: STORY_CHANGE_SINCE } };

/** The changes over the stand-in while the art is on its way. */
export const ChangedOnItsWay: Story = { args: { answer: undefined, change: STORY_CHANGE } };
