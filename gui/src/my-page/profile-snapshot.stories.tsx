import type { ScoreChange } from "@abth/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { PictureLane } from "../pictures/picture-lane";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import { i18nOf, type StoryGlobals } from "../story-kit/env";
import { STORY_KNOWN } from "../story-kit/know";
import { STORY_CHANGE, STORY_CHANGE_SINCE, STORY_PROFILE } from "../story-kit/profile";
import { STORY_SCORES } from "../story-kit/scores";
import { STORY_LANE, WAITING_LANE } from "../story-kit/story-pictures";
import { ProfileSnapshot } from "./profile-snapshot";

const CHANGES = STORY_SCORES.scores.flatMap(({ changes }) => changes);

const snapshot = (
  lane: PictureLane,
  globals: StoryGlobals,
  changes: readonly ScoreChange[] = [],
  change: TodaysChange | null = null,
) => (
  <ProfileSnapshot
    profile={STORY_PROFILE}
    change={change}
    charts={STORY_KNOWN}
    changes={changes}
    lane={lane}
    i18n={i18nOf(globals)}
  />
);

const meta = {
  title: "Cards and sections/ProfileSnapshot",
  tags: ["my-page"],
  render: (_args, { globals }) => snapshot(STORY_LANE, globals),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Scores read on one day or none: the score ranks, then the crowns, with no chart. */
export const Shown: Story = {};

/** Scores read on several days: the score ranks and the crowns side by side, each with its chart. */
export const OverTime: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, CHANGES),
};

/** The same with today's change at each count's top right. */
export const OverTimeChangedToday: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, CHANGES, STORY_CHANGE),
};

export const PicturesOnTheirWay: Story = {
  render: (_args, { globals }) => snapshot(WAITING_LANE, globals, CHANGES),
};

/** With what today gained or lost, as the Overview shows it. */
export const ChangedToday: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, [], STORY_CHANGE),
};

/** Counted from a read older than the day before. */
export const ChangedSinceAnEarlierRead: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, [], STORY_CHANGE_SINCE),
};
