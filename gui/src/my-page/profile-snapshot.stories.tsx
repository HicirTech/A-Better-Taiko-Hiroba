import type { Meta, StoryObj } from "@storybook/react-vite";

import type { PictureLane } from "../pictures/picture-lane";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import { i18nOf, type StoryGlobals } from "../story-kit/env";
import { STORY_CHANGE, STORY_CHANGE_SINCE, STORY_PROFILE } from "../story-kit/profile";
import { STORY_LANE, WAITING_LANE } from "../story-kit/story-pictures";
import { ProfileSnapshot } from "./profile-snapshot";

const snapshot = (lane: PictureLane, globals: StoryGlobals, change: TodaysChange | null = null) => (
  <ProfileSnapshot profile={STORY_PROFILE} change={change} lane={lane} i18n={i18nOf(globals)} />
);

const meta = {
  title: "Cards and sections/ProfileSnapshot",
  tags: ["my-page"],
  render: (_args, { globals }) => snapshot(STORY_LANE, globals),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Overview as a picture to share, the same in every theme, mode and window. */
export const Shown: Story = {};

export const PicturesOnTheirWay: Story = {
  render: (_args, { globals }) => snapshot(WAITING_LANE, globals),
};

/** With what today gained or lost, as the Overview shows it. */
export const ChangedToday: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, STORY_CHANGE),
};

/** Counted from a read older than the day before. */
export const ChangedSinceAnEarlierRead: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, STORY_CHANGE_SINCE),
};
