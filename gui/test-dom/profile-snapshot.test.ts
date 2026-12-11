import { describe, expect, test } from "bun:test";
import type { ChartReading, CrownState, ScoreChange, ScoreRank } from "@abth/core";
import { createTranslator } from "@abth/i18n";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { ProfileSnapshot } from "../src/my-page/profile-snapshot";
import type { ProfileView } from "../src/shared/session-port";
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

const pictureOf = (changes: readonly ScoreChange[]) =>
  render(
    createElement(ProfileSnapshot, {
      profile: PROFILE,
      change: null,
      charts: CHARTS,
      changes,
      lane: writeLane().lane,
      i18n: EN,
    }),
  ).container;

const headingsIn = (picture: Element) =>
  [...picture.querySelectorAll("section > h2")].map(({ textContent }) => textContent);

const heightOf = (picture: Element, chart: "crowns" | "ranks") =>
  picture
    .querySelector(`#profile-snapshot-${chart}-over-time-area`)
    ?.querySelector("svg")
    ?.getAttribute("height");

const panelLaidOut = (picture: Element) => {
  const panel = picture.querySelector("#panel");
  const crowns = picture.querySelector("#crowns");
  return panel === null || crowns === null
    ? null
    : {
        display: getComputedStyle(panel).display,
        crownsTop: Number.parseFloat(getComputedStyle(crowns).marginTop) || 0,
      };
};

describe("the profile's picture", () => {
  test("draws the score ranks and the crowns over time from two days on, over the blocks beside", () => {
    const picture = pictureOf([goldBetween(EARLIER, LATER)]);

    expect(headingsIn(picture)).toEqual([
      EN.t("know.ranksOverTime"),
      EN.t("panel.ranks"),
      EN.t("know.crownsOverTime"),
      EN.t("crowns.heading"),
    ]);
    expect(picture.querySelector("#profile-snapshot-ranks-over-time-area")).not.toBeNull();
    expect(picture.querySelector("#profile-snapshot-crowns-over-time-area")).not.toBeNull();
    expect(panelLaidOut(picture)).toEqual({ display: "grid", crownsTop: 24 });
  });

  test("stays as it was with reads of one day: no charts, the blocks one above the other", () => {
    const picture = pictureOf([goldBetween(LATER, LATER_THAT_DAY)]);

    expect(headingsIn(picture)).toEqual([EN.t("panel.ranks"), EN.t("crowns.heading")]);
    expect(picture.querySelector('[id$="-over-time-area"]')).toBeNull();
    expect(panelLaidOut(picture)).toEqual({ display: "flex", crownsTop: 24 });
  });

  test("stacks the crowns over time from the best, leaving the charts never played out", () => {
    const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");
    // A document with no layout measures every box 0 wide, and a chart draws only once measured.
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get: () => 480,
    });
    try {
      const picture = pictureOf([goldBetween(EARLIER, LATER)]);
      const bands = picture.querySelectorAll("#profile-snapshot-crowns-over-time-area polygon");

      expect([...bands].map((band) => band.getAttribute("data-band"))).toEqual([
        "donderful",
        "gold",
        "silver",
        "played",
      ]);
      // The bars' legends name the crowns and ranks: the charts keep their figures only, and stand as tall as each other.
      expect(
        picture.querySelector("#profile-snapshot-crowns-over-time-gold-percent"),
      ).not.toBeNull();
      expect(picture.querySelectorAll("#profile-snapshot-ranks-over-time-area li")).toHaveLength(8);
      expect(
        picture.querySelectorAll("#profile-snapshot-ranks-over-time-area li img"),
      ).toHaveLength(0);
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
