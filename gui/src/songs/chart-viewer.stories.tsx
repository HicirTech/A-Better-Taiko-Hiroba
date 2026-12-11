import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { chartPicturePng } from "../../scripts/mock-pictures";
import { modalLookOf, touchOf } from "../story-kit/devices";
import { i18nOf, storyShareOf } from "../story-kit/env";
import { pictureOf } from "../story-kit/picture-of";
import { found, press, rightClick } from "../story-kit/steps";
import { touchHold } from "../story-kit/touch";
import { LONG_PRESS_MS } from "../ui/use-long-press";
import { ChartViewer } from "./chart-viewer";

interface Args {
  readonly onClose: () => void;
}

const meta = {
  title: "Dialogs/ChartViewer",
  tags: ["songs"],
  parameters: { layout: "fullscreen" },
  render: (args, { globals }) => {
    const i18n = i18nOf(globals);
    const label = i18n.t("details.drawnPicture", { difficulty: i18n.t("difficulty.oni") });
    return (
      <ChartViewer
        {...args}
        chart={{ picture: pictureOf(chartPicturePng(4)), label, name: "abth-chart-1001-oni" }}
        share={storyShareOf(touchOf(globals))}
        touchFirst={touchOf(globals)}
        modalLook={modalLookOf(globals)}
        i18n={i18n}
      />
    );
  },
  args: { onClose: fn() },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A chart picture on the whole screen, zoomed by two fingers, the wheel or a double click. */
export const Chart: Story = {};

/** A long press on a touch screen, a right-click with a mouse: the ways to keep the picture. */
export const SavingThePicture: Story = {
  play: async ({ globals }) => {
    const frame = await found(".chart-viewer-frame");
    if (touchOf(globals)) {
      await touchHold(frame, 2 * LONG_PRESS_MS);
    } else {
      await rightClick(".chart-viewer-frame");
    }
  },
};

/** Once a way is done, the menu or the dialog is gone and the foot says how it ended. */
export const SavedThePicture: Story = {
  play: async (context) => {
    await SavingThePicture.play?.(context);
    await press(
      touchOf(context.globals) ? "#chart-viewer-actions-save" : "#chart-viewer-menu-save",
    );
  },
};
