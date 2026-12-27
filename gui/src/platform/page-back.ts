import { isObject } from "@abth/core";

import type { SystemBack } from "./system-back";

/** Safari's Back walks past an entry pushed ten seconds or more after the player's last tap. */
const TAP_COUNTS_MS = 9_000;
/** A finger that lands this near the left edge is Safari's swipe back, never the app's own. */
const SWIPE_BACK_EDGE_PX = 16;

const depthOf = (state: unknown) =>
  isObject(state) && typeof state.abth === "number" ? state.abth : 0;

/** The browser's Back, a button or Safari's swipe, heard by an entry the app keeps in the history. */
export const pageBack: SystemBack = {
  onScreen: true,
  listen: (onPress) => {
    let depth = depthOf(window.history.state);
    let held = depth > 0;
    let tappedAt = Number.NEGATIVE_INFINITY;
    const hold = () => {
      depth += 1;
      held = true;
      window.history.pushState({ abth: depth }, "");
    };
    const tapped = () => {
      tappedAt = performance.now();
      if (!held) {
        hold();
      }
    };
    const moved = ({ state }: PopStateEvent) => {
      const forward = depthOf(state) > depth;
      depth = depthOf(state);
      held = forward;
      if (forward) {
        return;
      }

      if (performance.now() - tappedAt < TAP_COUNTS_MS) {
        hold();
      }
      onPress();
    };
    const landed = (event: TouchEvent) => {
      const finger = event.touches[0];
      if (finger !== undefined && finger.clientX < SWIPE_BACK_EDGE_PX) {
        event.stopImmediatePropagation();
      }
    };
    window.addEventListener("popstate", moved);
    window.addEventListener("click", tapped, true);
    window.addEventListener("touchstart", landed, { capture: true, passive: true });
    return () => {
      window.removeEventListener("popstate", moved);
      window.removeEventListener("click", tapped, true);
      window.removeEventListener("touchstart", landed, true);
    };
  },
  leave: () => undefined,
};
