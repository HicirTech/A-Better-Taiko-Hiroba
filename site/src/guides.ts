import type { PlainMessageKey } from "@abth/i18n";
import type { Site } from "./words";

interface SectionWords {
  readonly title: string;
  readonly words: readonly string[];
  /** What the phone's picture beside the words shows, for a part that has one. */
  readonly alt?: string;
}

const GUIDE_IDS = ["scores"] as const;
type GuideId = (typeof GUIDE_IDS)[number];

/** A language's guides: each page of the app explained, part by part. */
export type GuideWords = Readonly<
  Record<
    GuideId,
    {
      readonly lead: string;
      readonly alt: string;
      readonly sections: Readonly<Record<string, SectionWords>>;
    }
  >
>;

/** Each guide's name, as the app's menu says it. */
const GUIDE_NAME: Readonly<Record<GuideId, PlainMessageKey>> = { scores: "nav.scores" };

export interface GuideSection extends SectionWords {
  readonly id: string;
}

export interface Guide {
  readonly id: GuideId;
  readonly title: string;
  readonly lead: string;
  readonly alt: string;
  readonly sections: readonly GuideSection[];
}

/** The guides in the site's language, which its pages show and its search reads alike. */
export const guidesOf = ({ words, t }: Site): readonly Guide[] =>
  GUIDE_IDS.map((id) => {
    const { lead, alt, sections }: GuideWords[GuideId] = words.guide[id];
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
