import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";

import { pageBack } from "../src/platform/page-back";
import { inADocument } from "./document";

inADocument();

const tap = () => document.body.click();
/** The browser moves to the entry that holds `state`, and says so. */
const move = (state: unknown) => {
  window.history.replaceState(state, "");
  window.dispatchEvent(new PopStateEvent("popstate", { state }));
};

describe("pageBack", () => {
  let presses = 0;
  let stop: () => void = () => undefined;
  const listen = () => {
    stop = pageBack.listen(() => {
      presses += 1;
    });
  };
  beforeEach(() => {
    presses = 0;
    window.history.replaceState(null, "");
  });
  afterEach(() => stop());

  test("keeps an entry from the first tap on, as Safari's Back walks past an earlier one", () => {
    listen();
    const before = window.history.state;
    tap();
    const push = spyOn(window.history, "pushState");
    tap();

    expect(before).toBeNull();
    expect(window.history.state).toEqual({ abth: 1 });
    expect(push).not.toHaveBeenCalled();
    push.mockRestore();
  });

  test("hears each Back soon after a tap, and keeps the next entry at once", () => {
    listen();
    tap();
    move(null);
    move(null);

    expect(presses).toBe(2);
    expect(window.history.state).toEqual({ abth: 1 });
  });

  test("keeps no entry long after the last tap, and one again at the next", () => {
    const now = spyOn(performance, "now").mockReturnValue(0);
    listen();
    tap();
    now.mockReturnValue(10_000);
    move(null);
    const left = window.history.state;
    tap();
    now.mockRestore();

    expect(presses).toBe(1);
    expect(left).toBeNull();
    expect(window.history.state).toEqual({ abth: 1 });
  });

  test("takes a step forward for no press", () => {
    listen();
    move({ abth: 1 });

    expect(presses).toBe(0);
  });

  test("goes on from the entry a reload leaves the page on", () => {
    window.history.replaceState({ abth: 2 }, "");
    listen();
    move({ abth: 1 });

    expect(presses).toBe(1);
  });

  test("leaves a touch at the very edge to the browser, and no other", () => {
    listen();
    const heard: number[] = [];
    const hear = (event: TouchEvent) => heard.push(event.touches[0]?.clientX ?? -1);
    document.addEventListener("touchstart", hear);
    for (const clientX of [4, 60]) {
      const touch = { clientX, clientY: 300 } as Touch;
      document.body.dispatchEvent(
        new TouchEvent("touchstart", { touches: [touch], bubbles: true }),
      );
    }
    document.removeEventListener("touchstart", hear);

    expect(heard).toEqual([60]);
  });
});
