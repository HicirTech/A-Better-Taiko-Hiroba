import { describe, expect, test } from "bun:test";

import {
  type ChartReading,
  MAX_RATING_SNAPSHOTS,
  parseRatingData,
  type RatingSnapshot,
  ratePlayer,
  type ScoreChange,
  snapshotOf,
} from "@abth/core";

import { playAt, ratingRecords } from "../src/rating/rating-records";
import type { ScoresView, ScoreView } from "../src/shared/session-port";

const THEN = "2026-10-01T10:00:00.000Z";
const NOW = "2026-10-05T10:00:00.000Z";
const NOTES = 1000;
const MEASURES = {
  constant: 9.5,
  totalNotes: NOTES,
  rollSeconds: 0,
  balloonCount: 0,
  composite: 40,
  avgDensity: 40,
  instDensity: 50,
  separation: 20,
  bpmChange: 5,
  hsChange: 0,
};
const DATA = parseRatingData("ourtaikoV1", [
  { id: 100, title: "A", constants: { oni: MEASURES } },
  { id: 200, title: "B", constants: { oni: MEASURES } },
]);
if (DATA === null) {
  throw new Error("the data did not parse");
}

const scoreFor = (good: number) => 1_000_000 - (NOTES - good) * 500;
const readingOf = (good: number | null, fetchedAt: string): ChartReading => ({
  crown: "silver",
  scoreRank: 5,
  highScore: good === null ? null : scoreFor(good),
  stageCount: 2,
  clearCount: 2,
  fullComboCount: 0,
  donderfulComboCount: 0,
  good,
  ok: good === null ? null : NOTES - good,
  bad: good === null ? null : 0,
  drumroll: good === null ? null : 0,
  maxCombo: good,
  fetchedAt,
});
const scoreOf = (
  songNo: string,
  good: number,
  changes: readonly ScoreChange[] = [],
): ScoreView => ({
  songTitle: `Song ${songNo}`,
  genre: null,
  level: 4,
  crown: "gold",
  scoreRank: 7,
  record: {
    highScore: scoreFor(good),
    good,
    ok: NOTES - good,
    bad: 0,
    drumroll: 0,
    maxCombo: good,
    stageCount: 3,
    clearCount: 3,
    fullComboCount: 1,
    donderfulComboCount: 0,
    options: { speed: 1, doron: false, abekobe: false, random: "none", supportChart: null },
  },
  songNo,
  genres: [],
  ranking: null,
  sections: [],
  recent: null,
  fetchedAt: NOW,
  changes,
  removed: false,
});
/** Song 100 read better today than it was on the first day. */
const RAISED: ScoreChange = {
  songNo: "100",
  level: 4,
  from: readingOf(900, THEN),
  to: readingOf(990, NOW),
};
const viewOf = (scores: readonly ScoreView[]): ScoresView => ({ scores, unread: 0, songs: [] });
const recordsOf = (kept: readonly RatingSnapshot[], view: ScoresView) =>
  ratingRecords(kept, view, DATA, ratePlayer(view.scores, DATA));

describe("ratingRecords", () => {
  const today = viewOf([scoreOf("100", 990), scoreOf("200", 950)]);
  const rated = ratePlayer(today.scores, DATA);
  const lower = snapshotOf(ratePlayer([scoreOf("100", 900), scoreOf("200", 950)], DATA), THEN);

  test("ends on today's rating after the kept ones, where the newest kept says otherwise", () => {
    const records = recordsOf([lower], today);
    expect(records.map(({ at }) => at)).toEqual([THEN, NOW]);
    expect(records.at(-1)?.figures).toEqual(rated.figures);
  });

  test("ends on the newest kept where it says what today's rating says", () => {
    const kept = snapshotOf(rated, THEN);
    expect(recordsOf([lower, kept], today).map(({ at }) => at)).toEqual([THEN, THEN]);
  });

  test("starts with the log's days before the first kept, none once the most are kept", () => {
    const logged = viewOf([scoreOf("100", 990, [RAISED]), scoreOf("200", 950)]);
    const days = recordsOf([], logged);
    expect(days.map(({ at }) => at)).toEqual([THEN, NOW]);
    expect(days[0]?.figures).toEqual(lower.figures);
    const full = Array.from({ length: MAX_RATING_SNAPSHOTS }, () => snapshotOf(rated, NOW));
    expect(recordsOf(full, logged)).toHaveLength(MAX_RATING_SNAPSHOTS);
  });
});

describe("playAt", () => {
  const score = scoreOf("100", 990, [RAISED]);

  test("gives the play as it stood, the changes read since undone", () => {
    const then = playAt(score, THEN);
    expect(then.record).toMatchObject({ highScore: scoreFor(900), good: 900, ok: 100 });
    expect(then).toMatchObject({ crown: "silver", scoreRank: 5, songNo: "100" });
  });

  test("gives the play as read now where nothing changed since", () => {
    expect(playAt(score, NOW)).toBe(score);
  });

  test("gives the play as read now where the reading then had no details", () => {
    const unread = scoreOf("100", 990, [{ ...RAISED, from: readingOf(null, THEN) }]);
    expect(playAt(unread, THEN)).toBe(unread);
  });
});
