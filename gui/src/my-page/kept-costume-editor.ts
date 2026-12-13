import { type CostumeSwatch, isRecord, isWholeNumber } from "@abth/core";

import { keptRead } from "../shared/reads/kept-read";
import { type CostumeEditorView, isCostumeSet } from "../shared/session-port";

// A swatch's colour goes into the page's styles as it was kept, so it must be one.
const HEX = /^#[0-9a-f]{6}$/i;

function paletteIn(value: unknown): CostumeSwatch[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const palette: CostumeSwatch[] = [];
  for (const swatch of value) {
    if (
      !isRecord(swatch) ||
      !isWholeNumber(swatch.id) ||
      typeof swatch.hex !== "string" ||
      !HEX.test(swatch.hex)
    ) {
      return null;
    }
    palette.push({ id: swatch.id, hex: swatch.hex });
  }
  return palette;
}

const isItems = (value: unknown): value is number[] =>
  Array.isArray(value) && value.every(isWholeNumber);

function costumeEditorIn({
  state,
  palette,
  slots,
}: Record<string, unknown>): CostumeEditorView | null {
  const keptPalette = paletteIn(palette);
  return isCostumeSet(state) && keptPalette !== null && Array.isArray(slots) && slots.every(isItems)
    ? { state, palette: keptPalette, slots: slots.map((items) => [...items]) }
    : null;
}

/** The costume editor as last read, shown while it is read again after a launch. */
export const KEPT_COSTUME_EDITOR = keptRead("abth.keptCostume", 1, costumeEditorIn);
