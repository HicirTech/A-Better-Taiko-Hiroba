import type { PlainMessageKey } from "@abth/i18n";
import { PAGES, type Page } from "../../gui/src/navigation/pages";
import type { Site } from "./words";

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

interface GuidePageWords {
  readonly lead: string;
  /** What the picture at the top shows, for a guide that has one. */
  readonly alt?: string;
  readonly sections: Readonly<Record<string, SectionWords>>;
}

const FIRST_GUIDES = ["start", "sync"] as const;
const FEATURE_GUIDES = ["songSearch", "songDetails", "gifts", "pipelines", "help"] as const;
export type OwnGuide = (typeof FIRST_GUIDES)[number] | (typeof FEATURE_GUIDES)[number];
type GuideId = Page | OwnGuide;

/** A language's guides: a page of the app without one does not compile. */
export type GuideWords = Readonly<Record<GuideId, GuidePageWords>>;

/** The guides' groups, in the menu's order. */
export const GUIDE_GROUPS = {
  first: FIRST_GUIDES,
  pages: PAGES,
  features: FEATURE_GUIDES,
} as const satisfies Record<string, readonly GuideId[]>;
export type GuideGroup = keyof typeof GUIDE_GROUPS;

/** A page's guide is named as the app's menu names the page. */
const PAGE_NAME: Readonly<Record<Page, PlainMessageKey>> = {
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
  /** The picture's file in a language's folder, without its ending. */
  readonly picture?: string;
}

export interface Guide extends Omit<GuidePageWords, "sections"> {
  readonly id: GuideId;
  readonly group: GuideGroup;
  readonly title: string;
  readonly sections: readonly GuideSection[];
}

const isPage = (id: GuideId): id is Page => (PAGES as readonly string[]).includes(id);

/** The guides in the site's language, which its pages show and its search reads alike. */
export const guidesOf = ({ words, t }: Site): readonly Guide[] =>
  (Object.keys(GUIDE_GROUPS) as GuideGroup[]).flatMap((group) =>
    GUIDE_GROUPS[group].map((id): Guide => {
      const { sections, ...page }: GuidePageWords = words.guide[id];
      return {
        id,
        group,
        ...page,
        title: isPage(id) ? t(PAGE_NAME[id]) : words.guideNames[id],
        sections: Object.entries(sections).map(([section, said]) => ({
          id: section,
          ...said,
          ...(said.alt !== undefined && { picture: `${id}-${section}-phone` }),
        })),
      };
    }),
  );

export const guideAddress = (guide: string, section?: string): string =>
  `guide-${guide}.html${section === undefined ? "" : `#${section}`}`;
