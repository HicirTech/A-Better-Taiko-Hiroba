import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { TodaysChange } from "../shared/todays-change/todays-change";
import { touchOf } from "../story-kit/devices";
import { i18nOf, STORY_TOAST, type StoryGlobals } from "../story-kit/env";
import { STORY_CHANGE, STORY_CHANGE_SINCE, STORY_PROFILE } from "../story-kit/profile";
import { STORY_LANE } from "../story-kit/story-pictures";
import { PanelCard } from "./panel-card";

const card = (change: TodaysChange | null, globals: StoryGlobals) => (
  <Box sx={{ maxWidth: 480 }}>
    <PanelCard
      crowns={STORY_PROFILE.crowns}
      ranks={STORY_PROFILE.panel.ranks}
      change={change}
      lane={STORY_LANE}
      toast={touchOf(globals) ? STORY_TOAST : undefined}
      i18n={i18nOf(globals)}
    />
  </Box>
);

const meta = {
  title: "Cards and sections/PanelCard",
  tags: ["my-page"],
  render: (_args, { globals }) => card(null, globals),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Overview's score ranks and crowns, each a share block. */
export const RanksAndCrowns: Story = {};

/** What today gained or lost, at the top right of each figure that changed. */
export const ChangedToday: Story = {
  render: (_args, { globals }) => card(STORY_CHANGE, globals),
};

/** Counted from a read older than the day before, which each block's heading names. */
export const ChangedSinceAnEarlierRead: Story = {
  render: (_args, { globals }) => card(STORY_CHANGE_SINCE, globals),
};
