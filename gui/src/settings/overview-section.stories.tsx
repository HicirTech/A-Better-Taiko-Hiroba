import type { Translator } from "@abth/i18n";
import { Box } from "@mui/material";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { action } from "storybook/actions";

import {
  DEFAULT_DAY_START,
  DEFAULT_TODAYS_CHANGE,
} from "../shared/todays-change/todays-change-choices";
import { i18nOf } from "../story-kit/env";
import { OverviewSection } from "./overview-section";

const shownAction = action("show today's change");
const startAction = action("start a day");

function Choosing({ i18n }: { readonly i18n: Translator }) {
  const [shown, setShown] = useState(DEFAULT_TODAYS_CHANGE);
  const [start, setStart] = useState(DEFAULT_DAY_START);
  return (
    <OverviewSection
      todaysChangeShown={shown}
      dayStart={start}
      i18n={i18n}
      onTodaysChangeShown={(next) => {
        setShown(next);
        shownAction(next);
      }}
      onDayStart={(next) => {
        setStart(next);
        startAction(next);
      }}
    />
  );
}

const meta = {
  title: "Cards and sections/OverviewSection",
  tags: ["settings"],
  render: (_args, { globals }) => (
    <Box sx={{ maxWidth: 600 }}>
      <Choosing i18n={i18nOf(globals)} />
    </Box>
  ),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Today's change shown, a day starting at 8:00. */
export const TodaysChange: Story = {};
