import type { en } from "./en";

/** One small thing the app does: what it is, how to do it, and where that differs by device. */
export interface SectionWords {
  readonly title: string;
  readonly words?: readonly string[];
  /** Done in this order. */
  readonly steps?: readonly string[];
  /** How it is done on a touch screen, where a computer does it another way. */
  readonly phone?: string;
  readonly computer?: string;
  /** What the picture beside it shows, for a section that has one. */
  readonly alt?: string;
}

export interface GuidePageWords {
  readonly lead: string;
  /** What the picture at the top shows, for a guide that has one. */
  readonly alt?: string;
  readonly sections: Readonly<Record<string, SectionWords>>;
}

type Said<Words> = Words extends GuidePageWords
  ? GuidePageWords
  : Words extends (...args: infer Args) => string
    ? (...args: Args) => string
    : Words extends string
      ? string
      : { readonly [Key in keyof Words]: Said<Words[Key]> };

/** What every language says of the site's own, a guide for each the English has. */
export type SiteWords = Said<typeof en>;
