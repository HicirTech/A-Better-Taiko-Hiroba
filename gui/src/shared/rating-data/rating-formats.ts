import type { RatingSystem } from "@abth/core";
import type { Translator } from "@abth/i18n";

// V1's constants go in steps of 0.1; V2's are measured, and OurTaiko writes them to two places.
const CONSTANT_PLACES: Readonly<Record<RatingSystem, number>> = { ourtaikoV1: 1, ourtaikoV2: 2 };

/** How rating figures are written: two places, changes signed, constants as their rating's are. */
export interface RatingFormats {
  readonly figure: Intl.NumberFormat;
  readonly change: Intl.NumberFormat;
  readonly constant: Intl.NumberFormat;
}

const TWO_PLACES = { minimumFractionDigits: 2, maximumFractionDigits: 2 } as const;

export const ratingFormats = (
  locale: Translator["locale"],
  system: RatingSystem,
): RatingFormats => {
  const places = CONSTANT_PLACES[system];
  return {
    figure: new Intl.NumberFormat(locale, TWO_PLACES),
    change: new Intl.NumberFormat(locale, { ...TWO_PLACES, signDisplay: "exceptZero" }),
    constant: new Intl.NumberFormat(locale, {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
    }),
  };
};

/** A change as written, or null where it comes to nothing at two places. */
export function changeWords(formats: RatingFormats, by: number): string | null {
  const words = formats.change.format(by);
  return words === formats.change.format(0) ? null : words;
}
