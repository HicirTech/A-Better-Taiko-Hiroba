import { describe, expect, test } from "bun:test";
import { createTranslator } from "@abth/i18n";
import { act, render } from "@testing-library/react/pure";
import { createElement } from "react";

import type { PictureWay, SystemShare } from "../src/platform";
import { ChartViewer, type ShownChart } from "../src/songs/chart-viewer";
import { LONG_PRESS_MS } from "../src/ui/use-long-press";
import { inADocument } from "./document";

inADocument();

const EN = createTranslator("en");
const BYTES = Uint8Array.from([1, 2, 3, 4, 5]);
const chartOf = (format: string): ShownChart => ({
  picture: {
    src: `data:image/${format};base64,${btoa(String.fromCharCode(...BYTES))}`,
    width: 4,
    height: 2,
  },
  label: "Extreme chart",
  name: "abth-chart-1005-oni-branched",
});

function viewer(ways: readonly PictureWay[], touchFirst: boolean, format = "webp") {
  const handed: { way: PictureWay; bytes: number[]; name: string }[] = [];
  const share: SystemShare = {
    ways,
    hand: (way, bytes, name) => {
      handed.push({ way, bytes: [...bytes], name });
      return Promise.resolve("done");
    },
  };
  render(
    createElement(ChartViewer, {
      chart: chartOf(format),
      share,
      touchFirst,
      modalLook: { phone: true, reducedMotion: true, covered: false },
      i18n: EN,
      onClose: () => undefined,
    }),
  );
  return handed;
}

const frame = () => {
  const found = document.querySelector(".chart-viewer-frame");
  if (!(found instanceof HTMLElement)) {
    throw new Error("the viewer's picture is not drawn");
  }
  return found;
};
const WAYS = /-(share|copy|save)$/;
const idsIn = (prefix: string) =>
  [...document.querySelectorAll(`[id^="${prefix}-"]`)]
    .map((found) => found.id)
    .filter((id) => WAYS.test(id));
const wait = (ms: number) => act(() => new Promise<void>((resolve) => setTimeout(resolve, ms)));

function rightClick() {
  act(() => {
    frame().dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 30 }),
    );
  });
}

/** One finger down, `moved` pixels away after a while, held for `ms`, then lifted. */
async function touch({ ms, moved }: { ms: number; moved: number }) {
  const target = frame();
  const finger = (x: number) => new Touch({ identifier: 1, target, clientX: x, clientY: 200 });
  const send = (type: string, x: number, touching: boolean) =>
    target.dispatchEvent(
      new TouchEvent(type, {
        touches: touching ? [finger(x)] : [],
        changedTouches: [finger(x)],
        bubbles: true,
        cancelable: true,
      }),
    );
  act(() => send("touchstart", 100, true));
  if (moved > 0) {
    act(() => send("touchmove", 100 + moved, true));
  }
  await wait(ms);
  act(() => send("touchend", 100 + moved, false));
}

describe("the chart viewer's menu", () => {
  test("opens at a right-click with the computer's ways, the clipboard only for a PNG", () => {
    viewer(["copy", "save"], false, "png");
    rightClick();

    expect(idsIn("chart-viewer-menu")).toEqual([
      "chart-viewer-menu-copy",
      "chart-viewer-menu-save",
    ]);
  });

  test("offers a computer a WebP to save alone, as the clipboard holds PNGs", () => {
    viewer(["copy", "save"], false, "webp");
    rightClick();

    expect(idsIn("chart-viewer-menu")).toEqual(["chart-viewer-menu-save"]);
  });

  test("saves the picture's own bytes under its name and its own extension", async () => {
    const handed = viewer(["copy", "save"], false, "webp");
    rightClick();
    await act(async () => document.getElementById("chart-viewer-menu-save")?.click());

    expect(handed).toEqual([
      { way: "save", bytes: [...BYTES], name: "abth-chart-1005-oni-branched.webp" },
    ]);
  });

  test("opens at a long press on a touch screen with a phone's ways, once the finger lifts", async () => {
    viewer(["share", "save"], true);
    await touch({ ms: LONG_PRESS_MS + 100, moved: 0 });

    expect(idsIn("chart-viewer-actions")).toEqual([
      "chart-viewer-actions-share",
      "chart-viewer-actions-save",
    ]);
  });

  test("does not open for a press that is shorter than a long press", async () => {
    viewer(["share", "save"], true);
    await touch({ ms: LONG_PRESS_MS / 2, moved: 0 });

    expect(idsIn("chart-viewer-actions")).toEqual([]);
  });

  test("does not open for a press that moves, which is a pan", async () => {
    viewer(["share", "save"], true);
    await touch({ ms: LONG_PRESS_MS + 100, moved: 60 });

    expect(idsIn("chart-viewer-actions")).toEqual([]);
  });

  test("keeps a touch screen's right-click and a computer's long press for nothing", async () => {
    viewer(["share", "save"], true);
    rightClick();
    expect(idsIn("chart-viewer-menu")).toEqual([]);
  });

  test("does not open for a long press on a computer", async () => {
    viewer(["copy", "save"], false);
    await touch({ ms: LONG_PRESS_MS + 100, moved: 0 });

    expect(idsIn("chart-viewer-actions")).toEqual([]);
  });
});
