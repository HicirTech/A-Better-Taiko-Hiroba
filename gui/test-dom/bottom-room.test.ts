import { describe, expect, test } from "bun:test";

import { PAGE_BOTTOM, PAGE_HEIGHT } from "../src/ui/frame-top";
import { ABOVE_SYNC_BAR, SYNC_BAR_PAGE } from "../src/ui/sync-bar";

const INSET = "env(safe-area-inset-bottom, 0px)";

describe("the room at the window's foot", () => {
  test("the frame's last room holds the system's bottom inset", () => {
    expect(PAGE_BOTTOM).toBe(`calc(32px + ${INSET})`);
  });

  test("a page's height takes off both insets, so the sync bar stays at the foot", () => {
    expect(PAGE_HEIGHT).toContain(PAGE_BOTTOM);
    expect(PAGE_HEIGHT).toContain("env(safe-area-inset-top, 0px)");
    expect(SYNC_BAR_PAGE.minHeight).toBe(PAGE_HEIGHT);
  });

  test("a snackbar keeps clear of the bottom inset when no bar stands", () => {
    for (const bottom of Object.values(ABOVE_SYNC_BAR.bottom)) {
      expect(bottom).toContain(`max(var(--sync-bar-height, 0px), ${INSET})`);
    }
  });
});
