import { describe, expect, test } from "bun:test";
import type { ChartReading, CrownState, ScoreChange, ScoreRank } from "@abth/core";
import { createTranslator } from "@abth/i18n";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { ProfileSnapshot } from "../src/my-page/profile-snapshot";
import type { ProfileView } from "../src/shared/session-port";
import type { TodaysChange } from "../src/shared/todays-change/todays-change";
import { known } from "../test/known-fixtures";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

const EN = createTranslator("en");
const PROFILE: ProfileView = {
  nickname: "サンプルどん",
  title: "サンプルの称号",
  rename: "open",
  region: null,
  dan: null,
  crowns: { silver: 11, gold: 2, donderful: 1 },
  panel: { countLevel: 5, ranks: { 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 } },
  medal: null,
  favoriteSong: null,
  favoriteFolder: [],
  fetchedAt: "2026-12-08T12:05:00.000Z",
};
// A week apart, so each falls on a day of its own in any time zone.
const EARLIER = "2026-12-01T12:00:00.000Z";
const LATER = "2026-12-08T12:00:00.000Z";
const LATER_THAT_DAY = "2026-12-08T12:01:00.000Z";
const CHARTS = [
  known({ songNo: "1001", crown: "gold", scoreRank: 6 }),
  known({ songNo: "1002", level: 5, difficulty: "ura", crown: "played", scoreRank: 3 }),
  known({ songNo: "1003", crown: "none", scoreRank: null, hits: null }),
];

const reading = (crown: CrownState, scoreRank: ScoreRank, fetchedAt: string): ChartReading => ({
  crown,
  scoreRank,
  highScore: 900_000,
  stageCount: 3,
  clearCount: 1,
  fullComboCount: 0,
  donderfulComboCount: 0,
  good: 500,
  ok: 20,
  bad: 5,
  drumroll: 10,
  maxCombo: 400,
  fetchedAt,
});
/** Song 1001 went from silver to gold between two reads. */
const goldBetween = (from: string, to: string): ScoreChange => ({
  songNo: "1001",
  level: 4,
  from: reading("silver", 5, from),
  to: reading("gold", 6, to),
});

const pictureOf = (changes: readonly ScoreChange[], change: TodaysChange | null = null) =>
  render(
    createElement(ProfileSnapshot, {
      profile: PROFILE,
      change,
      charts: CHARTS,
      changes,
      lane: writeLane().lane,
      i18n: EN,
    }),
  ).container;

const headingsIn = (picture: Element) =>
  [...picture.querySelectorAll("section > h2")].map(({ textContent }) => textContent);

const textOf = (picture: Element, id: string) => picture.querySelector(`#${id}`)?.textContent;

const heightOf = (picture: Element, chart: "crowns" | "ranks") =>
  picture
    .querySelector(`#profile-snapshot-${chart}-over-time-area`)
    ?.querySelector("svg")
    ?.getAttribute("height");

const panelDisplay = (picture: Element) => {
  const panel = picture.querySelector("#panel");
  return panel === null ? null : getComputedStyle(panel).display;
};

describe("the profile's picture", () => {
  test("holds the score ranks and the crowns side by side from two days on, each with its chart", () => {
    const picture = pictureOf([goldBetween(EARLIER, LATER)]);

    expect(headingsIn(picture)).toEqual([EN.t("panel.ranks"), EN.t("crowns.heading")]);
    expect(picture.querySelector("#ranks #profile-snapshot-ranks-over-time-area")).not.toBeNull();
    expect(picture.querySelector("#crowns #profile-snapshot-crowns-over-time-area")).not.toBeNull();
    expect(panelDisplay(picture)).toBe("grid");
  });

  test("draws no share bar and no percent: each legend item shows Hiroba's count", () => {
    const picture = pictureOf([goldBetween(EARLIER, LATER)]);

    expect(picture.querySelector("#ranks-bar, #crowns-bar")).toBeNull();
    expect(textOf(picture, "crowns-silver-percent")).toBe("11");
    expect(textOf(picture, "rank-8-percent")).toBe("7");
  });

  test("gives no figures at the charts' right edge: one legend a block", () => {
    const picture = pictureOf([goldBetween(EARLIER, LATER)]);

    expect(picture.querySelectorAll("#ranks li")).toHaveLength(7);
    expect(picture.querySelectorAll("#crowns li")).toHaveLength(3);
  });

  test("stays one above the other with reads of one day: legends only, no charts or bars", () => {
    const picture = pictureOf([goldBetween(LATER, LATER_THAT_DAY)]);

    expect(headingsIn(picture)).toEqual([EN.t("panel.ranks"), EN.t("crowns.heading")]);
    expect(picture.querySelector('[id$="-over-time-area"]')).toBeNull();
    expect(picture.querySelector("#ranks-bar, #crowns-bar")).toBeNull();
    expect(panelDisplay(picture)).toBe("flex");
    expect(textOf(picture, "crowns-gold-percent")).toBe("2");
  });

  test("shows today's change on its score panel, not in the legends under its charts", () => {
    const picture = pictureOf([goldBetween(EARLIER, LATER)], {
      crowns: { silver: -1, gold: 2, donderful: 0 },
      ranks: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 3, 7: 0, 8: 0 },
      since: null,
    });

    expect(textOf(picture, "profile-snapshot-score-panel-change-crowns-gold")).toBe("+2");
    expect(textOf(picture, "profile-snapshot-score-panel-change-rank-6")).toBe("+3");
    expect(picture.querySelector("#crowns-gold-change, #rank-6-change")).toBeNull();
  });

  test("stacks the counts from the best, with the crowns three and the ranks seven, as tall as each other", () => {
    const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
    // A document with no layout measures every box 0 wide, and a chart draws only once measured.
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 480,
    });
    try {
      const picture = pictureOf([goldBetween(EARLIER, LATER)]);
      const bandsOf = (chart: "crowns" | "ranks") =>
        [...picture.querySelectorAll(`#profile-snapshot-${chart}-over-time-area polygon`)].map(
          (band) => band.getAttribute("data-band"),
        );

      expect(bandsOf("crowns")).toEqual(["donderful", "gold", "silver"]);
      expect(bandsOf("ranks")).toEqual(["8", "7", "6", "5", "4", "3", "2"]);
      expect(heightOf(picture, "crowns")).toBeTruthy();
      expect(heightOf(picture, "crowns")).toBe(heightOf(picture, "ranks"));
    } finally {
      if (own === undefined) {
        Reflect.deleteProperty(HTMLElement.prototype, "clientWidth");
      } else {
        Object.defineProperty(HTMLElement.prototype, "clientWidth", own);
      }
    }
  });
});
