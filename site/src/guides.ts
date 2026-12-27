import type { PlainMessageKey } from "@abth/i18n";
import { PAGES, type Page } from "../../gui/src/navigation/pages";
import type { Site } from "./words";

interface SectionWords {
  readonly title: string;
  readonly words: readonly string[];
  /** What the phone's picture beside the words shows, for a part that has one. */
  readonly alt?: string;
}

/** A language's guides: a page of the app without one does not compile. */
export type GuideWords = Readonly<
  Record<
    Page,
    {
      readonly lead: string;
      readonly alt: string;
      readonly sections: Readonly<Record<string, SectionWords>>;
    }
  >
>;

/** Each guide's name, as the app's menu says it. */
const GUIDE_NAME: Readonly<Record<Page, PlainMessageKey>> = {
  overview: "nav.overview",
  scores: "nav.scores",
  rating: "nav.rating",
  knowYourself: "nav.knowYourself",
  costume: "nav.costume",
  nameTitle: "nav.nameTitle",
  favorites: "nav.favorites",
  gameSettings: "nav.gameSettings",
  settings: "nav.settings",
};

export interface GuideSection extends SectionWords {
  readonly id: string;
}

export interface Guide {
  readonly id: Page;
  readonly title: string;
  readonly lead: string;
  readonly alt: string;
  readonly sections: readonly GuideSection[];
}

/** The guides in the site's language, which its pages show and its search reads alike. */
export const guidesOf = ({ words, t }: Site): readonly Guide[] =>
  PAGES.map((id) => {
    const { lead, alt, sections }: GuideWords[Page] = words.guide[id];
    return {
      id,
      title: t(GUIDE_NAME[id]),
      lead,
      alt,
      sections: Object.entries(sections).map(([section, said]) => ({ id: section, ...said })),
    };
  });

export const guideAddress = (guide: string, section?: string): string =>
  `guide-${guide}.html${section === undefined ? "" : `#${section}`}`;
