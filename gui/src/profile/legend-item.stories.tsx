import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RANK_COLOUR } from "../shared/panel-colours";
import type { IconWant } from "../shared/session-port";
import { touchOf } from "../story-kit/devices";
import { i18nOf, STORY_TOAST } from "../story-kit/env";
import { STORY_LANE } from "../story-kit/story-pictures";
import { LegendItem } from "./legend-item";

interface Args {
  readonly icon: IconWant | null;
  /** Today's change shows at the percent's top right. */
  readonly changed: boolean;
}

const meta = {
  title: "Stats/LegendItem",
  tags: ["profile"],
  render: ({ icon, changed }, { globals }) => {
    const i18n = i18nOf(globals);
    const change = { shown: "+2", said: i18n.t("panel.changeToday", { change: "+2" }) };
    return (
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0 }}>
        <LegendItem
          id="story-rank-8"
          name={i18n.t("scoreRank.8")}
          figure="1.2%"
          colour={RANK_COLOUR[8]}
          icon={icon}
          count={i18n.t("panel.countOf", { count: "3", total: "240" })}
          change={changed ? change : undefined}
          order={0}
          place={null}
          lane={STORY_LANE}
          toast={touchOf(globals) ? STORY_TOAST : undefined}
        />
      </Box>
    );
  },
  args: { icon: { kind: "rankIcon", rank: 8 }, changed: false },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** An item's icon and percent. */
export const WithIcon: Story = {};

/** Its coloured dot, where the item has no icon. */
export const DotOnly: Story = { args: { icon: null } };

/** What it gained today, at its percent's top right. */
export const ChangedToday: Story = { args: { changed: true } };
