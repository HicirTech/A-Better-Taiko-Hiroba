import {
  chartKey,
  type RatingSnapshot as KeptRating,
  type PlayerRating,
  type RatingSystem,
  ratePlayer,
  ratingChanges,
  snapshotOf,
} from "@abth/core";
import type { Meta, StoryObj } from "@storybook/react-vite";

import type { PictureLane } from "../pictures/picture-lane";
import { ratingDataOf } from "../shared/rating-data/read-rating-data";
import { i18nOf, type StoryGlobals } from "../story-kit/env";
import { STORY_PROFILE } from "../story-kit/profile";
import { STORY_RATING_DATA, STORY_RATING_DATA_V2, STORY_SCORES } from "../story-kit/scores";
import { storyCatalogue } from "../story-kit/songs";
import { STORY_LANE, WAITING_LANE } from "../story-kit/story-pictures";
import { playAt, type RecordComparison } from "./rating-records";
import { RatingSnapshot } from "./rating-snapshot";

const ratedBy = (system: RatingSystem, text: string): PlayerRating => {
  const data = ratingDataOf(system, text);
  return data === null
    ? { system, figures: [], charts: [] }
    : ratePlayer(STORY_SCORES.scores, data);
};
const RATED: Readonly<Record<RatingSystem, PlayerRating>> = {
  ourtaikoV1: ratedBy("ourtaikoV1", STORY_RATING_DATA),
  ourtaikoV2: ratedBy("ourtaikoV2", STORY_RATING_DATA_V2),
};
const SCORE_OF = new Map(STORY_SCORES.scores.map((score) => [chartKey(score), score]));
const CATALOGUE = storyCatalogue();

const THEN = "2026-09-26T21:04:00.000Z";
/** Three weeks before the scores' read: the two best charts not played yet, rhythm higher. */
const recordThen = (): KeptRating | null => {
  const data = ratingDataOf("ourtaikoV1", STORY_RATING_DATA);
  const best = new Set(RATED.ourtaikoV1.charts.slice(0, 2).map(chartKey));
  const rhythm = RATED.ourtaikoV1.figures.find(({ figure }) => figure === "rhythm")?.value ?? 0;
  if (data === null) {
    return null;
  }
  const then = snapshotOf(
    ratePlayer(
      STORY_SCORES.scores
        .filter((score) => !best.has(chartKey(score)))
        .map((score) => playAt(score, THEN)),
      data,
    ),
    THEN,
  );
  return {
    ...then,
    figures: then.figures.map((one) =>
      one.figure === "rhythm" ? { ...one, value: rhythm + 0.25 } : one,
    ),
  };
};
const comparisonOf = (before: KeptRating | null): RecordComparison | null =>
  before === null
    ? null
    : {
        before,
        changes: ratingChanges(before, snapshotOf(RATED.ourtaikoV1, STORY_PROFILE.fetchedAt)),
      };

const snapshot = (
  lane: PictureLane,
  globals: StoryGlobals,
  system: RatingSystem,
  comparison: RecordComparison | null = null,
) => (
  <RatingSnapshot
    profile={STORY_PROFILE}
    rated={RATED[system]}
    comparison={comparison}
    scoreOf={SCORE_OF}
    catalogue={CATALOGUE}
    lane={lane}
    readAt={STORY_PROFILE.fetchedAt}
    i18n={i18nOf(globals)}
  />
);

const meta = {
  title: "Cards and sections/RatingSnapshot",
  tags: ["rating"],
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, "ourtaikoV1"),
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** The Rating page as a picture to share, the same in every theme, mode and window. */
export const Shown: Story = {};

/** Against the record before: the rating's change, the earlier shape, and each chart's move. */
export const WithItsChanges: Story = {
  render: (_args, { globals }) =>
    snapshot(STORY_LANE, globals, "ourtaikoV1", comparisonOf(recordThen())),
};

/** Rated by V2: its own six skills, Hard charts among the rest, its name in the bar. */
export const RatedByV2: Story = {
  render: (_args, { globals }) => snapshot(STORY_LANE, globals, "ourtaikoV2"),
};

export const PicturesOnTheirWay: Story = {
  render: (_args, { globals }) => snapshot(WAITING_LANE, globals, "ourtaikoV1"),
};
