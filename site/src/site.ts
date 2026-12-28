import { createTranslator, LOCALES, type Locale, type Translator } from "@abth/i18n";
import { SITE_WORDS, type SiteWords } from "@abth/i18n/site";

/** A page's language: the site's words, and the app's beside them. */
export interface Site {
  readonly locale: Locale;
  readonly words: SiteWords;
  readonly t: Translator["t"];
}

export const siteIn = (locale: Locale): Site => ({
  locale,
  words: SITE_WORDS[locale],
  t: createTranslator(locale).t,
});

export const SITES: readonly Site[] = LOCALES.map(siteIn);
