/** The site's words, apart from the app's so that neither carries the other's. */
import type { Locale } from "../types";
import { en } from "./en";
import { ja } from "./ja";
import type { SiteWords } from "./types";
import { zhHans } from "./zh-Hans";
import { zhHant } from "./zh-Hant";

export type { GuidePageWords, SectionWords, SiteWords } from "./types";

export const SITE_WORDS: Readonly<Record<Locale, SiteWords>> = {
  en,
  ja,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
};
