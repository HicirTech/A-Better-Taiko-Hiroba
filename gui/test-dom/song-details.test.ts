import { describe, expect, test } from "bun:test";
import { err, type Level } from "@abth/core";
import { createTranslator } from "@abth/i18n";
import { act, render } from "@testing-library/react/pure";
import { createElement } from "react";

import { READ_AT, RECORD } from "../../core/test/score-fixtures";
import { chart, song } from "../../core/test/song-fixtures";
import type { ChosenSong } from "../src/shared/scores/use-scores";
import type { ScoresFailure, ScoreView } from "../src/shared/session-port";
import type { ListedSong, SongCatalogue } from "../src/shared/song-catalogue/use-song-catalogue";
import { SongSearch, type SongSearchProps } from "../src/song-search/song-search";
import type { ChartPort } from "../src/songs/chart-port";
import { SongDetails, type SongDetailsProps, type SongScores } from "../src/songs/song-details";
import type { OpenedSong } from "../src/songs/use-song-details";
import { MENU_EDGE_PX } from "../src/ui/swipe-gesture";
import { inADocument } from "./document";
import { writeLane } from "./write-fakes";

inADocument();

const EN = createTranslator("en");
const SONG: ListedSong = {
  ...song({
    songNo: "1001",
    levels: { easy: 2, normal: 3, hard: 5, oni: 7, ura: 8 },
    charts: { easy: chart(), normal: chart(), hard: chart(), oni: chart(), ura: chart() },
  }),
  chineseNames: [],
};
const played = (level: Level, highScore: number): ScoreView => ({
  songNo: "1001",
  songTitle: "サンプル曲アルファ",
  genre: 1,
  genres: [1],
  level,
  crown: "gold",
  scoreRank: 6,
  record: { ...RECORD, highScore },
  ranking: 12,
  sections: [],
  recent: null,
  fetchedAt: READ_AT,
  changes: [],
  removed: false,
});
const EXTREME = played(4, 950_000);
const HARD = played(3, 990_000);
const FAILURE: ScoresFailure = { kind: "unexpectedPage", detail: "path=/score_detail.php" };

/** The details' setting, counting what the song's page reads and what the scores page asks. */
function detailsOf(scores: Partial<SongScores> = {}) {
  const reads = { density: 0, songs: [] as ChosenSong[] };
  const port: ChartPort = {
    readChartPicture: () => Promise.resolve(err({ code: "none" })),
    readCdnChart: () => Promise.resolve(err({ code: "none" })),
    readDrawnChart: () => Promise.resolve(null),
    keepDrawnChart: () => Promise.resolve(),
    readChartDensity: () => {
      reads.density += 1;
      return Promise.resolve(err({ code: "noChart" }));
    },
    readChartTja: () => Promise.resolve(err({ code: "noChart" })),
  };
  const setting = {
    port,
    share: { ways: ["save"], hand: () => Promise.resolve("done") },
    lane: writeLane().lane,
    touchFirst: false,
    modalLook: { phone: true, reducedMotion: true, covered: false },
    chartSource: "cdn",
    shownDifficulty: "oni",
    scores: {
      view: { scores: [EXTREME, HARD], unread: 0, songs: [] },
      reading: false,
      song: null,
      failure: null,
      readSong: (chosen: ChosenSong) => {
        reads.songs.push(chosen);
        return Promise.resolve();
      },
      ...scores,
    },
    i18n: EN,
    onClose: () => undefined,
  } satisfies Omit<SongDetailsProps, "opened" | "song">;
  return { setting, reads };
}

const opening = (page: OpenedSong["page"], difficulty: OpenedSong["difficulty"] = null) => ({
  songNo: "1001",
  difficulty,
  page,
});

const shown = (selector: string) => {
  const found = document.querySelector(selector);
  if (!(found instanceof HTMLElement)) {
    throw new Error(`${selector} is not drawn`);
  }
  return found;
};
const press = (selector: string) => act(() => shown(selector).click());
const selected = (tab: string) => shown(`#song-details-tab-${tab}`).getAttribute("aria-selected");
const chosen = (difficulty: string) =>
  shown(`#song-details-chart-${difficulty}`).getAttribute("aria-pressed");
// Emotion, loaded before the document is, writes the elements' styles in tags among them.
const textOf = (selector: string) => {
  const copy = shown(selector).cloneNode(true) as HTMLElement;
  for (const style of copy.querySelectorAll("style")) {
    style.remove();
  }
  return copy.textContent ?? "";
};
/** The song page's reads, answered at once, have ended. */
const readsSettled = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)));

/** One finger drawn sideways from `fromX` to `toX` inside the details. */
function swipe(fromX: number, toX: number) {
  const target = shown("#song-details-content");
  const finger = (x: number) => new Touch({ identifier: 1, target, clientX: x, clientY: 300 });
  const send = (type: string, x: number, touching: boolean) =>
    target.dispatchEvent(
      new TouchEvent(type, {
        touches: touching ? [finger(x)] : [],
        changedTouches: [finger(x)],
        bubbles: true,
      }),
    );
  act(() => {
    send("touchstart", fromX, true);
    send("touchmove", (fromX + toX) / 2, true);
    send("touchmove", toX, true);
    send("touchend", toX, false);
  });
}

describe("a song's details", () => {
  test("open on the scores of the chart they were opened from, reading nothing of the song", () => {
    const { setting, reads } = detailsOf();
    render(
      createElement(SongDetails, { ...setting, opened: opening("scores", "oni"), song: SONG }),
    );

    expect(selected("scores")).toBe("true");
    expect(chosen("oni")).toBe("true");
    expect(textOf("#score-details-high-score")).toContain("950,000");
    expect(shown("#song-details-song").hidden).toBe(true);
    expect(shown("#song-details-song").childElementCount).toBe(0);
    expect(reads.density).toBe(0);
  });

  test("open on the song on Settings' difficulty, Extreme's inner chart first", async () => {
    const { setting, reads } = detailsOf();
    render(createElement(SongDetails, { ...setting, opened: opening("song"), song: SONG }));
    await readsSettled();

    expect(selected("song")).toBe("true");
    expect(chosen("ura")).toBe("true");
    expect(shown("#song-details-scores").hidden).toBe(true);
    expect(reads.density).toBe(1);
  });

  test("turn by their tabs, the chart chosen holding on both pages", async () => {
    const { setting, reads } = detailsOf();
    render(
      createElement(SongDetails, { ...setting, opened: opening("scores", "oni"), song: SONG }),
    );

    press("#song-details-tab-song");
    await readsSettled();
    expect(selected("song")).toBe("true");
    expect(shown("#song-details-scores").hidden).toBe(true);
    expect(reads.density).toBe(1);

    press("#song-details-chart-hard");
    await readsSettled();
    press("#song-details-tab-scores");
    expect(selected("scores")).toBe("true");
    expect(chosen("hard")).toBe("true");
    expect(textOf("#score-details-high-score")).toContain("990,000");
  });

  test("say on their scores page that a chart was not played", () => {
    const { setting } = detailsOf();
    render(
      createElement(SongDetails, { ...setting, opened: opening("scores", "easy"), song: SONG }),
    );

    expect(chosen("easy")).toBe("true");
    expect(textOf("#score-details-not-played")).toBe(EN.t("details.notPlayed"));
    expect(document.querySelector("#score-details-high-score")).toBeNull();
  });

  test("read the song's scores from their scores page, and say there that the read failed", () => {
    const { setting, reads } = detailsOf();
    const opened = opening("scores", "easy");
    const { rerender } = render(createElement(SongDetails, { ...setting, opened, song: SONG }));
    const failed = { ...setting, scores: { ...setting.scores, failure: FAILURE } };

    rerender(createElement(SongDetails, { ...failed, opened, song: SONG }));
    expect(document.querySelector("#score-details-failure")).toBeNull();

    press("#score-details-read-song");
    expect(reads.songs).toEqual([{ songNo: "1001", songTitle: "サンプル曲アルファ" }]);
    expect(document.querySelector("#score-details-failure")).not.toBeNull();
  });

  test("keep both pages for a song the list lacks, offering the charts played", () => {
    const { setting, reads } = detailsOf();
    render(
      createElement(SongDetails, { ...setting, opened: opening("scores", "hard"), song: null }),
    );

    expect(textOf("#song-details-title")).toBe("サンプル曲アルファ");
    const offered = [...document.querySelectorAll("#song-details-charts button")];
    expect(offered.map((button) => button.id)).toEqual([
      "song-details-chart-hard",
      "song-details-chart-oni",
    ]);
    press("#song-details-tab-song");
    expect(textOf("#song-details-not-listed")).toBe(EN.t("details.notListed"));
    expect(reads.density).toBe(0);
  });

  test("turn by a sideways swipe on a touch screen, but leave a right one at the left edge", async () => {
    const { setting } = detailsOf();
    const touched = { ...setting, touchFirst: true };
    render(createElement(SongDetails, { ...touched, opened: opening("song"), song: SONG }));
    await readsSettled();

    swipe(300, 100);
    expect(selected("scores")).toBe("true");
    swipe(MENU_EDGE_PX, 300);
    expect(selected("scores")).toBe("true");
    swipe(MENU_EDGE_PX + 1, 300);
    expect(selected("song")).toBe("true");
  });
});

describe("a song's details that a launch left open on its scores", () => {
  const LISTED: SongCatalogue = {
    songs: new Map([[SONG.songNo, SONG]]),
    list: [SONG],
    status: { phase: "read", failure: null, progress: null },
    state: "ready",
    failure: null,
    readIfFailed: () => undefined,
    readIfStale: () => undefined,
    readWhole: () => Promise.resolve(),
    wholeRead: null,
  };
  const searchWith = (view: SongScores["view"]) => {
    const props: SongSearchProps = {
      catalogue: LISTED,
      songDetails: {
        ...detailsOf({ view }).setting,
        keeping: { left: opening("scores", "oni"), onChange: () => undefined },
      },
      touchFirst: false,
      wide: false,
      shownDifficulty: "oni",
      keptSearches: {
        searches: [],
        remember: () => undefined,
        forget: () => undefined,
        reload: () => undefined,
      },
      i18n: EN,
      onOpen: () => undefined,
      children: () => null,
    };
    return createElement(SongSearch, props);
  };

  test("open over the song search once the kept scores are in, the played chart on show", () => {
    const drawn = (selector: string) => document.querySelector(selector) !== null;
    const { rerender } = render(searchWith(null));
    expect(drawn("#song-details")).toBe(false);

    rerender(searchWith({ scores: [EXTREME, HARD], unread: 0, songs: [] }));
    expect(chosen("oni")).toBe("true");
    expect(textOf("#song-details-scores")).toContain("950,000");
    expect(drawn("#score-details-not-played")).toBe(false);
  });
});
