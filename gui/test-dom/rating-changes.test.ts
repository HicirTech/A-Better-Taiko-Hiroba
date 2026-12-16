import { describe, expect, test } from "bun:test";
import { type ChartChange, type ChartRating, chartKey } from "@abth/core";
import { createTranslator } from "@abth/i18n";
import { ThemeProvider } from "@mui/material";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { RECORD } from "../../core/test/score-fixtures";
import { RatedList } from "../src/rating/rated-list";
import { type RadarFigure, RatingRadar } from "../src/rating/rating-radar";
import type { RecordComparison } from "../src/rating/rating-records";
import { TotalChange } from "../src/rating/total-change";
import { changeWords, ratingFormats } from "../src/shared/rating-data/rating-formats";
import type { ScoreView } from "../src/shared/session-port";
import type { SongCatalogue } from "../src/shared/song-catalogue/use-song-catalogue";
import { appTheme } from "../src/theme/app-theme";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

const EN = createTranslator("en");
const FORMATS = ratingFormats("en", "ourtaikoV1");
// The rows fall back on Hiroba's own titles where the song list has nothing.
const NO_SONG_LIST = { songs: new Map() } as unknown as SongCatalogue;

const chartOf = (songNo: string, rating: number): ChartRating => ({
  songNo,
  level: 4,
  accuracy: 0.98,
  constant: 10,
  figures: { rating },
});
const scoreOf = (songNo: string): ScoreView => ({
  songTitle: `Song ${songNo}`,
  genre: null,
  level: 4,
  crown: "gold",
  scoreRank: 6,
  record: RECORD,
  songNo,
  genres: [],
  ranking: null,
  sections: [],
  recent: null,
  fetchedAt: "2026-10-10T12:00:00.000Z",
  changes: [],
  removed: false,
});
// The radar takes the app's own text styles from its theme.
const radarOf = (before?: readonly RadarFigure[]) =>
  render(
    createElement(
      ThemeProvider,
      { theme: appTheme },
      createElement(RatingRadar, {
        figures: [
          { name: "Power", value: 8 },
          { name: "Speed", value: 7 },
          { name: "Accuracy", value: 9 },
        ],
        format: (value: number) => FORMATS.figure.format(value),
        before,
        change: (by: number) => changeWords(FORMATS, by),
      }),
    ),
  ).container;

const CHARTS = ["1", "2", "3", "4", "5"].map((songNo, place) => chartOf(songNo, 10 - place));
const listOf = (changes: ReadonlyMap<string, ChartChange>) =>
  render(
    createElement(RatedList, {
      id: "rated",
      heading: "rating.best",
      charts: CHARTS,
      scoreOf: new Map(CHARTS.map((chart) => [chartKey(chart), scoreOf(chart.songNo)])),
      catalogue: NO_SONG_LIST,
      lane: writeLane().lane,
      formats: FORMATS,
      i18n: EN,
      changes,
    }),
  ).container;

describe("a record's charts against the record before", () => {
  test("are marked left of their figures as they moved, and not where the move rounds to none", () => {
    const changes = new Map<string, ChartChange>([
      ["1/4", { kind: "cameIn" }],
      ["2/4", { kind: "wentOut" }],
      ["3/4", { kind: "stayed", by: 0.123 }],
      ["4/4", { kind: "stayed", by: -0.05 }],
      ["5/4", { kind: "stayed", by: 0.001 }],
    ]);
    const container = listOf(changes);

    const marks = CHARTS.map(
      ({ songNo }) =>
        container.querySelector(`[data-song-no="${songNo}"] .rating-value-line .rating-change`)
          ?.textContent ?? null,
    );

    expect(marks).toEqual(["New", "Out", "+0.12", "-0.05", null]);
    const line = (songNo: string) =>
      container.querySelector(`[data-song-no="${songNo}"] .rating-value-line`);
    expect(line("1")?.firstElementChild?.className).toBe("rating-change");
    expect(line("1")?.lastElementChild?.className).toBe("rating-value");
    expect(line("5")?.children).toHaveLength(1);
    expect(container.querySelectorAll(".rating-change")).toHaveLength(4);
  });

  test("keep the room of a list with no mark, so the lists under one another stay in line", () => {
    const roomOf = (list: HTMLElement) =>
      [...list.querySelectorAll(".rating-figures")].map((figures) => {
        const { width, minWidth } = getComputedStyle(figures);
        return { width, minWidth };
      });

    const marked = roomOf(listOf(new Map([["1/4", { kind: "cameIn" }]])));

    expect(marked).toHaveLength(CHARTS.length);
    expect(marked).toEqual(roomOf(listOf(new Map())));
  });
});

describe("the rating radar", () => {
  test("draws the record before's shape under, and tells each skill's change that is one", () => {
    const radar = radarOf([
      { name: "Power", value: 7.5 },
      { name: "Speed", value: 7 },
      { name: "Accuracy", value: 9.2 },
    ]);

    expect(radar.querySelector(".rating-radar-before")).not.toBeNull();
    expect(radar.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Power 8.00 +0.50, Speed 7.00, Accuracy 9.00 -0.20",
    );
    expect(
      [...radar.querySelectorAll(".rating-radar-change")].map((line) => line.textContent),
    ).toEqual(["+0.50", "-0.20"]);
  });

  test("draws one shape and no change with no record before", () => {
    const radar = radarOf();

    expect(radar.querySelector(".rating-radar-before")).toBeNull();
    expect(radar.querySelector(".rating-radar-change")).toBeNull();
    expect(radar.querySelector("svg")?.getAttribute("aria-label")).toBe(
      "Power 8.00, Speed 7.00, Accuracy 9.00",
    );
  });
});

describe("the rating's change under its total", () => {
  const totalChange = (by: number) =>
    render(
      createElement(TotalChange, {
        id: "change",
        comparison: {
          before: { at: "2026-12-01T10:32:00.000Z", system: "ourtaikoV1", figures: [], charts: [] },
          changes: { figures: { rating: by }, charts: new Map() },
        } as unknown as RecordComparison,
        formats: FORMATS,
        variant: "body2",
        i18n: EN,
      }),
    ).container.querySelector("#change")?.textContent;

  test("is signed where it moved", () => {
    expect(totalChange(0.12)).toStartWith("+0.12 since ");
  });

  test("says it is unchanged where it rounds to none", () => {
    expect(totalChange(0.001)).toStartWith("Unchanged since ");
    expect(totalChange(0.001)).not.toContain("0.00");
  });
});
