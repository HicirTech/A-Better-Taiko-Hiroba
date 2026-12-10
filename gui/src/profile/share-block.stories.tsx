import type { Translator } from "@abth/i18n";
import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { touchOf } from "../story-kit/devices";
import { i18nOf, STORY_TOAST, type StoryGlobals } from "../story-kit/env";
import { rankShares } from "../story-kit/shares";
import { STORY_LANE } from "../story-kit/story-pictures";
import { ShareBlock, type ShareItem } from "./share-block";

const SINCE = "2026-10-12T21:04:00.000Z";

/** The made-up ranks, two of them changed since a read some days before. */
const changedRanks = (i18n: Translator): readonly ShareItem[] =>
  rankShares(i18n).map((item, at) => {
    const shown = at === 2 ? "−1" : at === 3 ? "+1" : null;
    return shown === null
      ? item
      : {
          ...item,
          change: {
            shown,
            said: i18n.t("panel.changeSince", { change: shown, time: i18n.dateTime(SINCE) }),
          },
        };
  });

const block = (globals: StoryGlobals, changed: boolean) => {
  const i18n = i18nOf(globals);
  return (
    <Box sx={{ maxWidth: 480 }}>
      <ShareBlock
        id="story-ranks"
        heading={i18n.t("panel.ranks")}
        note={changed ? i18n.t("panel.since", { time: i18n.dateTime(SINCE) }) : undefined}
        items={changed ? changedRanks(i18n) : rankShares(i18n)}
        lane={STORY_LANE}
        toast={touchOf(globals) ? STORY_TOAST : undefined}
        i18n={i18n}
      />
    </Box>
  );
};

const meta = {
  title: "Stats/ShareBlock",
  tags: ["profile"],
  render: (_args, { globals }) => block(globals, false),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** A heading, one bar of shares and its legend, as GitHub shows a repository's languages. */
export const Ranks: Story = {};

/** Changes at their figures' top right, and at the heading's end the read they count from. */
export const ChangedSinceAnEarlierRead: Story = {
  render: (_args, { globals }) => block(globals, true),
};
