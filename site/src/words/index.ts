import { createTranslator, LOCALES, type Locale, type Translator } from "@abth/i18n";
import { en } from "./en";
import { ja } from "./ja";
import { zhHans } from "./zh-Hans";
import { zhHant } from "./zh-Hant";

type Said<Words> = Words extends (...args: infer Args) => string
  ? (...args: Args) => string
  : Words extends string
    ? string
    : { readonly [Key in keyof Words]: Said<Words[Key]> };

/** What every language says of the site's own; the app's words come from `@abth/i18n`. */
export type SiteWords = Said<typeof en>;

/** A page's language: the site's words, and the app's beside them. */
export interface Site {
  readonly locale: Locale;
  readonly words: SiteWords;
  readonly t: Translator["t"];
}

const WORDS: Readonly<Record<Locale, SiteWords>> = {
  en,
  ja,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
};

export const siteIn = (locale: Locale): Site => ({
  locale,
  words: WORDS[locale],
  t: createTranslator(locale).t,
});

export const SITES: readonly Site[] = LOCALES.map(siteIn);
