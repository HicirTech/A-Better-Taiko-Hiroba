import { detectLocale, isLocale, type Locale } from "@abth/i18n";

const KEY = "abth-site.language";

/** Keeps the language a reader picked, for the next time they come to the site's root. */
export function keepLanguage(locale: string): void {
  try {
    window.localStorage.setItem(KEY, locale);
  } catch {
    // A browser that keeps nothing goes by its own languages.
  }
}

/** The language picked before, else the first of the browser's that the site speaks. */
export function readersLanguage(): Locale {
  let kept: string | null = null;
  try {
    kept = window.localStorage.getItem(KEY);
  } catch {
    // As above.
  }
  return isLocale(kept) ? kept : detectLocale(navigator.languages);
}
