import { describe, expect, test } from "bun:test";
import { createTranslator } from "@abth/i18n";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { PanelCard } from "../src/my-page/panel-card";
import type { TodaysChange } from "../src/shared/todays-change/todays-change";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

const EN = createTranslator("en");
const SINCE = "2026-12-08T12:00:00.000Z";
const CHANGE: TodaysChange = {
  crowns: { silver: -1, gold: 2, donderful: 0 },
  ranks: { 2: 0, 3: 0, 4: -1, 5: 1, 6: 0, 7: 0, 8: 12 },
  since: null,
};

const cardWith = (change: TodaysChange | null) =>
  render(
    createElement(PanelCard, {
      crowns: { silver: 11, gold: 2, donderful: 1 },
      ranks: { 2: 4, 3: 9, 4: 18, 5: 31, 6: 25, 7: 12, 8: 3 },
      change,
      lane: writeLane().lane,
      toast: undefined,
      i18n: EN,
    }),
  ).container;

const changesIn = (card: HTMLElement) =>
  Object.fromEntries(
    [...card.querySelectorAll('[id$="-change"]')].map((shown) => [shown.id, shown.textContent]),
  );
const nameOf = (card: HTMLElement, id: string) =>
  card.querySelector(`#${id}`)?.closest("li")?.getAttribute("aria-label");

describe("the Overview's panel card", () => {
  test("shows each count's change today under its figure, signed, and nothing for none", () => {
    const card = cardWith(CHANGE);

    expect(changesIn(card)).toEqual({
      "crowns-silver-change": "−1",
      "crowns-gold-change": "+2",
      "rank-4-change": "−1",
      "rank-5-change": "+1",
      "rank-8-change": "+12",
    });
    expect(nameOf(card, "crowns-gold")).toBe("Full Combo 14.3%, +2 today");
    expect(nameOf(card, "crowns-donderful")).toBe("Donderful Combo 7.1%");
    expect(card.querySelector("#ranks-note, #crowns-note")).toBeNull();
  });

  test("names when its changes count from, where that read is older than the day before", () => {
    const card = cardWith({ ...CHANGE, since: SINCE });
    const time = EN.dateTime(SINCE);

    expect(card.querySelector("#ranks-note")?.textContent).toBe(`Since ${time}`);
    expect(card.querySelector("#crowns-note")?.textContent).toBe(`Since ${time}`);
    expect(nameOf(card, "rank-8")).toBe(`Rainbow Kiwami 2.9%, +12 since ${time}`);
  });

  test("leaves a block with no change without the note", () => {
    const card = cardWith({
      ...CHANGE,
      crowns: { silver: 0, gold: 0, donderful: 0 },
      since: SINCE,
    });

    expect(card.querySelector("#ranks-note")).not.toBeNull();
    expect(card.querySelector("#crowns-note")).toBeNull();
  });

  test("is as it was with no change to show", () => {
    const card = cardWith(null);

    expect(changesIn(card)).toEqual({});
    expect(card.querySelector("#ranks-note, #crowns-note")).toBeNull();
    expect(nameOf(card, "crowns-gold")).toBe("Full Combo 14.3%");
  });
});
