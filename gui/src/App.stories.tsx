import { err, ok } from "@abth/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import { dayStartOf } from "./shared/local-day";
import type { MyPageCounts } from "./shared/session-port";
import { DEFAULT_DAY_START } from "./shared/todays-change/todays-change-choices";
import { onDevice, touchOf } from "./story-kit/devices";
import { KEPT_PAGE_PROFILE, PAGE_PROFILE } from "./story-kit/profile";
import { found, press } from "./story-kit/steps";
import { appOn } from "./story-kit/story-app";
import { neverAnswers } from "./story-kit/story-port";

const HOUR_MS = 60 * 60 * 1000;

/** My page as last read before today began: fewer of the higher crowns and ranks. */
function readBeforeToday(): MyPageCounts {
  const { crowns, panel } = PAGE_PROFILE;
  const { ranks } = panel;
  return {
    crowns: { silver: crowns.silver + 1, gold: crowns.gold - 2, donderful: crowns.donderful - 1 },
    panel: { ...panel, ranks: { ...ranks, 4: ranks[4] + 2, 6: ranks[6] - 3, 8: ranks[8] - 1 } },
    fetchedAt: new Date(
      dayStartOf(new Date(), DEFAULT_DAY_START).getTime() - HOUR_MS,
    ).toISOString(),
  };
}

const meta = {
  title: "Pages/Overview/App",
  tags: ["app"],
  parameters: { layout: "fullscreen" },
  render: appOn("overview"),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The whole window, signed in, on the Overview; the navigation goes to every page. */
export const Overview: Story = {};

/** No session: the sign-in card, and no navigation. */
export const SignedOut: Story = {
  render: appOn("overview", { isSignedIn: () => Promise.resolve(false) }),
};

/** My page is on its way. */
export const Reading: Story = { render: appOn("overview", { readProfile: neverAnswers }) };

/** My page did not come: why, in place of the profile, under the song search. */
export const ReadFailed: Story = {
  render: appOn("overview", {
    readProfile: () =>
      Promise.resolve(err({ kind: "unexpectedPage", detail: "path=/mypage_top.php status=200" })),
  }),
};

/** Hiroba's own error page came in place of my page: the song search works all the same. */
export const HirobaError: Story = {
  render: appOn("overview", { readProfile: () => Promise.resolve(err({ kind: "siteError" })) }),
};

/** Hiroba could not be reached: my page as last read, under why and when, with no どんメダル. */
export const KeptProfile: Story = {
  render: appOn("overview", {
    readProfile: () => Promise.resolve(err({ kind: "unreachable" })),
    keptProfile: () => Promise.resolve(KEPT_PAGE_PROFILE),
  }),
};

/** Opened again: my page as last read at once, read again behind it as the note at the foot says. */
export const OpenedAgain: Story = {
  render: appOn("overview", {
    readProfile: neverAnswers,
    keptProfile: () => Promise.resolve(KEPT_PAGE_PROFILE),
  }),
};

/** My page read now, against the last read before the day began: what each count gained today. */
export const TodaysChange: Story = {
  render: appOn("overview", {
    readProfile: () =>
      Promise.resolve(ok({ ...PAGE_PROFILE, fetchedAt: new Date().toISOString() })),
    myPageCounts: () => Promise.resolve([readBeforeToday()]),
  }),
};

/** A newer release is out: what is new, with Download and Later. */
export const UpdateOffered: Story = {
  render: appOn("overview", {
    readUpdateFeed: () =>
      Promise.resolve(
        ok({
          version: "9.0.0",
          notes: { en: ["A newer version of the app."], ja: ["新しいバージョンです。"] },
        }),
      ),
  }),
};

/** The navigation's scan on a phone: the camera sees a mystery gift, offered to be accepted. */
export const ScanningAGift: Story = {
  globals: onDevice("phone"),
  play: async ({ globals }) => {
    // A computer's scan opens the system's picture chooser, which a story cannot answer.
    if (touchOf(globals)) {
      await found("#nav-menu", 10_000);
      await press("#nav-menu");
      await press("#scan");
    }
  },
};
