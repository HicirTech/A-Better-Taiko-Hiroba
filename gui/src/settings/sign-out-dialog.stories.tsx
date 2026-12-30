import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";

import { i18nOf } from "../story-kit/env";
import { SignOutDialog } from "./sign-out-dialog";

interface Args {
  readonly onAnswer: (confirmed: boolean) => void;
}

const meta = {
  title: "Dialogs/SignOutDialog",
  tags: ["settings"],
  parameters: { layout: "fullscreen" },
  render: (args, { globals }) => <SignOutDialog {...args} open i18n={i18nOf(globals)} />,
  args: { onAnswer: fn() },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Asks before the player is signed out, saying what goes and what stays on the device. */
export const Asking: Story = {};
