import { describe, expect, test } from "bun:test";
import { createTranslator } from "@abth/i18n";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { PanelCard } from "../src/my-page/panel-card";
import { ProfileSnapshot } from "../src/my-page/profile-snapshot";
import { ScorePanel } from "../src/my-page/score-panel";
import type { ProfileView } from "../src/shared/session-port";
import type { TodaysChange } from "../src/shared/todays-change/todays-change";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

const EN = createTranslator("en");
const SINCE = "2026-12-08T12:00:00.000Z";
const CROWNS = { silver: 11, gold: 2, donderful: 1 };
const RANKS = { 2: 4, 3: 9, 4: 18, 5: 31, 6: 25, 7: 12, 8: 3 };
const PANEL = { countLevel: 5, ranks: RANKS };
const PROFILE: ProfileView = {
  nickname: "サンプルどん",
  title: "",
  rename: "open",
  region: null,
  dan: null,
  medal: null,
  favoriteSong: null,
  favoriteFolder: [],
  crowns: CROWNS,
  panel: PANEL,
  fetchedAt: "2026-12-11T00:00:00.000Z",
};
const CHANGE: TodaysChange = {
  crowns: { silver: -1, gold: 2, donderful: 0 },
  ranks: { 2: 0, 3: 0, 4: -1, 5: 1, 6: 0, 7: 0, 8: 12 },
  since: null,
};

const panelWith = (change: TodaysChange | null) =>
  render(
    createElement(ScorePanel, {
      panel: PANEL,
      crowns: CROWNS,
      change,
      answer: undefined,
      i18n: EN,
      ref: null,
    }),
  ).container;

const cardWith = () =>
  render(
    createElement(PanelCard, {
      crowns: CROWNS,
      ranks: RANKS,
      lane: writeLane().lane,
      toast: undefined,
      i18n: EN,
    }),
  ).container;

const marksOn = (panel: HTMLElement) =>
  Object.fromEntries(
    [...panel.querySelectorAll("[id^='score-panel-change-']")].map((mark) => [
      mark.id,
      mark.textContent,
    ]),
  );

describe("the score panel's changes", () => {
  test("mark each count that changed today with its signed change, and no other", () => {
    expect(marksOn(panelWith(CHANGE))).toEqual({
      "score-panel-change-crowns-silver": "−1",
      "score-panel-change-crowns-gold": "+2",
      "score-panel-change-rank-4": "−1",
      "score-panel-change-rank-5": "+1",
      "score-panel-change-rank-8": "+12",
    });
  });

  test("stand beside the count inside its own coloured box, leaving the count's text alone", () => {
    const panel = panelWith(CHANGE);
    const count = panel.querySelector("#score-panel-rank-8");
    const mark = panel.querySelector("#score-panel-change-rank-8");

    expect(count?.textContent).toBe("3");
    expect(mark?.parentElement).toBe(count?.parentElement);
    expect(mark?.getAttribute("aria-hidden")).toBe("true");
    expect(panel.querySelector("#score-panel-change-crowns-donderful")).toBeNull();
  });

  test("are one colour, apart from the counts' on either row", () => {
    const panel = panelWith(CHANGE);
    const colourOf = (count: string) => {
      const box = panel.querySelector(count)?.parentElement;
      return box === null || box === undefined ? null : getComputedStyle(box).color;
    };
    const colours = new Set(
      [...panel.querySelectorAll("[id^='score-panel-change-']")].map(
        (mark) => getComputedStyle(mark).color,
      ),
    );

    expect(colours.size).toBe(1);
    const [colour] = colours;
    expect(colour).not.toBe(colourOf("#score-panel-rank-8"));
    expect(colour).not.toBe(colourOf("#score-panel-crowns-gold"));
  });

  test("are one size, whatever the count's change", () => {
    const panel = panelWith(CHANGE);
    const sizes = new Set(
      [...panel.querySelectorAll("[id^='score-panel-change-']")].map(
        (mark) => getComputedStyle(mark).fontSize,
      ),
    );

    expect(sizes.size).toBe(1);
    expect([...sizes][0]).not.toBe("");
  });

  test("say each change to screen readers, with when it counts from", () => {
    const today = panelWith(CHANGE).textContent;
    const since = panelWith({ ...CHANGE, since: SINCE }).textContent;

    expect(today).toContain("+12 today");
    expect(since).toContain(`+12 since ${EN.dateTime(SINCE)}`);
  });

  test("name where the changes count from under the panel, only when it is before the day before", () => {
    expect(panelWith(CHANGE).querySelector("#score-panel-since")).toBeNull();
    expect(
      panelWith({ ...CHANGE, since: SINCE }).querySelector("#score-panel-since")?.textContent,
    ).toBe(`Changes counted since ${EN.dateTime(SINCE)}`);
  });

  test("show nothing with no change, or with every count unchanged", () => {
    const none = {
      crowns: { silver: 0, gold: 0, donderful: 0 },
      ranks: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    };

    expect(marksOn(panelWith(null))).toEqual({});
    expect(marksOn(panelWith({ ...none, since: SINCE }))).toEqual({});
    expect(panelWith({ ...none, since: SINCE }).querySelector("#score-panel-since")).toBeNull();
  });
});

describe("the Overview's panel card", () => {
  test("draws its legends without any change, which the score panel carries", () => {
    const card = cardWith();

    expect(card.querySelector("[id$='-change']")).toBeNull();
    expect(card.querySelector("#ranks-note, #crowns-note")).toBeNull();
    expect(card.querySelector("#crowns-gold")?.closest("li")?.getAttribute("aria-label")).toBe(
      "Full Combo 14.3%",
    );
  });
});

describe("the profile's picture", () => {
  test("marks the changes on its score panel and leaves its legends without them", () => {
    const picture = render(
      createElement(ProfileSnapshot, {
        profile: PROFILE,
        change: CHANGE,
        charts: [],
        changes: [],
        lane: writeLane().lane,
        i18n: EN,
      }),
    ).container;

    expect(marksOn(picture)).toEqual({});
    expect(picture.querySelector("#profile-snapshot-score-panel-change-rank-8")?.textContent).toBe(
      "+12",
    );
    expect(picture.querySelector("[id$='-change']")).toBeNull();
    expect(picture.querySelector("#ranks-note, #crowns-note")).toBeNull();
  });
});
