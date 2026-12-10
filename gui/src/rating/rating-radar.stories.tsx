import type { PlainMessageKey } from "@abth/i18n";
import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { i18nOf } from "../story-kit/env";
import { RatingRadar } from "./rating-radar";

/** The six skills the radar draws, in the page's order, with made-up values. */
const SKILLS: readonly (readonly [PlainMessageKey, number])[] = [
  ["rating.figure.power", 8.1],
  ["rating.figure.stamina", 6.4],
  ["rating.figure.speed", 9.2],
  ["rating.figure.accuracy", 7.7],
  ["rating.figure.rhythm", 5.9],
  ["rating.figure.complex", 6.8],
];

/** How far each skill moved since the record before: some up, one down, one not at all. */
const MOVED: readonly number[] = [0.4, 0.15, 0, -0.35, 0.6, 0.05];

const meta = {
  title: "Stats/RatingRadar",
  tags: ["rating"],
  render: (_args, { globals }) => {
    const i18n = i18nOf(globals);
    return (
      <Box sx={{ maxWidth: 360 }}>
        <RatingRadar
          figures={SKILLS.map(([name, value]) => ({ name: i18n.t(name), value }))}
          format={(value) => i18n.number(value)}
        />
      </Box>
    );
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The player's skills, each a spoke of the radar, its value at the spoke's end. */
export const Skills: Story = {};

/** Over the shape of the record before, each skill's change under its value. */
export const AgainstAnEarlierShape: Story = {
  render: (_args, { globals }) => {
    const i18n = i18nOf(globals);
    const signed = new Intl.NumberFormat(i18n.locale, { signDisplay: "exceptZero" });
    return (
      <Box sx={{ maxWidth: 360 }}>
        <RatingRadar
          figures={SKILLS.map(([name, value]) => ({ name: i18n.t(name), value }))}
          format={(value) => i18n.number(value)}
          before={SKILLS.map(([name, value], place) => ({
            name: i18n.t(name),
            value: value - (MOVED[place] ?? 0),
          }))}
          change={(by) => (by === 0 ? null : signed.format(by))}
        />
      </Box>
    );
  },
};
