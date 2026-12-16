import { expect, test } from "bun:test";
import { createTranslator } from "@abth/i18n";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { PartPanel } from "../src/my-page/costume-part-panel";
import { PARTS_PANEL_ID } from "../src/my-page/costume-part-tiles";
import { SET } from "../test/history-fixtures";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

/** Whether the panel takes no pick, as it is drawn. */
function shut(state: { readonly held: boolean; readonly kept: boolean }): boolean {
  const { unmount } = render(
    createElement(PartPanel, {
      ...state,
      view: { state: SET, palette: [{ id: 3, hex: "#336699" }], slots: [[1], [2], [3], [4], [5]] },
      draft: SET,
      lane: writeLane().lane,
      i18n: createTranslator("en"),
      part: "colorFace",
      wide: false,
      onPickColour: () => undefined,
      onPickItem: () => undefined,
    }),
  );
  const inert = document.getElementById(PARTS_PANEL_ID)?.hasAttribute("inert");
  unmount();
  return inert === true;
}

test("a part's colours take a pick once the editor was read, not while it is kept or saved", () => {
  expect(shut({ held: false, kept: false })).toBe(false);
  expect(shut({ held: false, kept: true })).toBe(true);
  expect(shut({ held: true, kept: false })).toBe(true);
});
