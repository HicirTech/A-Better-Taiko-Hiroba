/** The Overview's song search: its bar, the searches kept, a song's details and chart pictures. */
import { cdnChartPath, cdnDensityPath } from "../../src/shared/song-catalogue/abth-cdn";
import type { ChartSource } from "../../src/shared/song-catalogue/chart-source";
import { LONG_HOLD_MS } from "../../src/ui/pull-gesture";
import { MENU_EDGE_PX } from "../../src/ui/swipe-gesture";
import { ABTH_CDN_PATH, CDN_DRAWING_HEIGHT } from "../mock-abth-cdn";
import {
  BRANCHED_CHART,
  MISCOUNTED_CHART,
  MISSING_CHART,
  PLAIN_CHART,
  servedChartPath,
} from "../mock-ese";
import { TITLE_PLATE } from "../mock-pictures";
import { chartPicturePath, SONG_CATALOGUE_PATH } from "../mock-song-catalogue";
import { en, PHONE_TALL, TOP_BAND_PX } from "./config";
import type { Ctx, LaneSection } from "./context";
import { allHeld, pageHelpers, same, settle, waitFor } from "./harness";
import { hitsOn } from "./stand-in";

/** The stand-in's one picture of 1005's inner chart. */
const INNER_PICTURE = chartPicturePath("1005", "ura", 1);
const EDGE_PX = 24;
/** The narrowest phone the details are drawn for. */
const NARROW_PHONE = { width: 360, height: 780 } as const;

/** A long press on the details' read button: whether it reloaded the song, and what it heard. */
interface LongHold {
  readonly took: boolean;
  readonly events: readonly string[];
}

const songSearchKeys = [
  "searchBarInTheTopBand",
  "searchBarAcrossAPhone",
  "searchFieldKeepsItsPlace",
  "searchFieldLefts",
  "searchTakesTheShareButtonsPlace",
  "searchShowsTheTempo",
  "notFoundUnframed",
  "notFoundTellsTheLongHold",
  "longHoldReadsTheSongListAgain",
  "searchKeptWhenASongOpens",
  "keptSearchesUnframed",
  "searchAgainFromTheKeptOne",
  "searchForgotten",
  "chartSourceDefaultsToCdn",
  "detailsOpenOnTheSongFromTheSearch",
  "detailsOpenOnTheInnerChart",
  "detailsChartsShowTheirIcons",
  "chartPictureOpensFullScreen",
  "detailsOpenOnTheShownDifficulty",
  "densityDrawnForAMappedChart",
  "densityBranchesChosen",
  "densityReadFromTheCdn",
  "densityKeptAndReadAgain",
  "densityNotDrawnWhenTheNotesDiffer",
  "densityNotDrawnWithoutAChart",
  "densityAsksEseWhereTheCdnHasNone",
  "keptWikiPictureStaysUnderTja",
  "longHoldRedrawsTheSong",
  "longHoldReadsTheNumbersAndTheChartFile",
  "longHoldLeavesTaikoWikiPictures",
  "longHoldPresses",
  "chartDrawnFromTheTja",
  "drawnChartKept",
  "noTjaFallsBackWithANotice",
  "differingChartDrawnWithANote",
  "cdnDrawingShown",
  "cdnDrawingKept",
  "cdnLackingFallsBackWithANotice",
  "detailsShowTheChartPictures",
  "chartPictureAskedOnce",
  "fiveChartsInOneRowOnAPhone",
  "detailsCloseOnlyWithAPointer",
  "noMenuBySwipesPastTheDetailsEdge",
  "menuSwipesOverTheDetails",
  "searchLeftByItsArrow",
  "shareBackOnceTheSearchIsLeft",
  "portraitCloseToItsPlateOnAPhone",
] as const;

async function songSearch(ctx: Ctx) {
  const { results } = ctx;
  const { click, goTo, page, textOf } = ctx.app;
  const {
    atSize,
    attribute,
    boxOf,
    exists,
    gone,
    inPlace,
    menuOpen,
    mousePress,
    press,
    shown,
    swipe,
    touchEmulated,
  } = pageHelpers(page);
  // A button slid out of the band keeps its box: only its visibility says it is gone.
  const seen = (selector: string) =>
    page.evaluate<boolean>(
      `document.querySelector(${JSON.stringify(selector)})?.checkVisibility({ visibilityProperty: true }) ?? false`,
    );
  const search = (query: string) =>
    page.evaluate(
      `(() => { const input = document.querySelector("#song-search-input"); input.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, ${JSON.stringify(query)}); input.dispatchEvent(new Event("input", { bubbles: true })); })()`,
    );
  const chosenChart = () =>
    page.evaluate<string | null>(
      `document.querySelector('#song-details [aria-pressed="true"]')?.id ?? null`,
    );
  const kept = () =>
    page.evaluate<string[]>(
      `[...document.querySelectorAll("#song-search-recent .MuiListItemButton-root")].map((row) => row.textContent)`,
    );
  const openSong = async (query: string, songNo: string) => {
    await search(query);
    await shown(`#song-search-row-${songNo} button`);
    await page.evaluate(`document.querySelector("#song-search-row-${songNo} button").click()`);
    await shown("#song-details-title");
    await inPlace("#song-details");
  };
  const closeSong = async () => {
    await click("#song-details-close");
    await gone("#song-details");
  };
  const soon = (label: string, probe: () => Promise<boolean>) =>
    waitFor(label, async () => (await probe()) || undefined, 5_000).catch(() => false);
  const pictureDrawn = () =>
    waitFor(
      "a chart picture drawn",
      async () =>
        (await page.evaluate<boolean>(
          `[...document.querySelectorAll("#song-details-pictures img.chart-picture")].some((img) => img.complete && img.naturalWidth > 0)`,
        )) || undefined,
    );
  const showDifficulty = async (difficulty: string) => {
    await goTo("settings");
    await shown(`#shown-difficulty-${difficulty}`);
    await click(`#shown-difficulty-${difficulty}`);
    await goTo("overview");
    await shown("#song-search-input");
  };
  const chooseChartSource = async (source: ChartSource) => {
    await goTo("settings");
    await shown(`#chart-source-${source}`);
    await click(`#chart-source-${source}`);
    await goTo("overview");
    await shown("#song-search-input");
  };
  const chartDrawn = () =>
    waitFor(
      "a chart drawn from its TJA",
      async () =>
        (await page.evaluate<boolean>(
          `[...document.querySelectorAll("#song-details-pictures img.drawn-chart")].some((img) => img.complete && img.naturalWidth > 0)`,
        )) || undefined,
    );

  await goTo("overview");
  await shown("#song-search");
  const bar = await boxOf("#song-search");
  const shareAtRest = await boxOf("#overview-share");
  results.searchBarInTheTopBand =
    bar.top >= 0 && bar.bottom <= TOP_BAND_PX && !(await exists("#song-search-panel"));
  const fieldLeft = () =>
    page.evaluate<number>(
      `document.querySelector("#song-search-input").getBoundingClientRect().left`,
    );
  // Read at rest, before the phone's size below, which the page can still be leaving just after.
  const leftAtRest = await fieldLeft();
  results.searchBarAcrossAPhone = await atSize(PHONE_TALL.width, PHONE_TALL.height, async () => {
    await touchEmulated(true);
    try {
      const across = await boxOf("#song-search");
      const share = await boxOf("#overview-share");
      // The window's own scroll bar takes from its width on the desktop, as a phone's does not.
      const width = await page.evaluate<number>("document.documentElement.clientWidth");
      // The bar runs from the left to the share, which ends the band at the right.
      return (
        across.left <= EDGE_PX &&
        share.right >= width - EDGE_PX &&
        across.right <= share.left &&
        share.left - across.right <= EDGE_PX &&
        Math.max(across.bottom, share.bottom) <= TOP_BAND_PX
      );
    } finally {
      await touchEmulated(false);
    }
  });

  await search("signal");
  await shown("#song-search-row-1019");
  const leftSearching = await fieldLeft();
  results.searchFieldKeepsItsPlace = leftSearching === leftAtRest;
  // Both places, so a run that finds the field moved shows by how much.
  results.searchFieldLefts = [leftAtRest, leftSearching];
  results.searchTakesTheShareButtonsPlace = await soon(
    "the search across the share button's room",
    async () =>
      !(await seen("#overview-share")) &&
      Math.abs((await boxOf("#song-search")).right - shareAtRest.right) <= 1,
  );
  results.searchShowsTheTempo =
    (await textOf("#song-search-row-1019"))?.includes("BPM 85.85–257.5") === true;
  const framedWithSongs = await exists("#song-search-panel.MuiPaper-root");
  await search("iqwioe");
  await shown("#song-search-none");
  results.notFoundUnframed = framedWithSongs && !(await exists("#song-search-panel.MuiPaper-root"));
  results.notFoundTellsTheLongHold =
    (await textOf("#song-search-new-song")) ===
    en.t("search.newSongHold", { button: en.t("profile.readAgain"), seconds: LONG_HOLD_MS / 1000 });
  // Held with the search open, Read again reads taiko.wiki's whole song list again, asking nothing.
  const listReads = await hitsOn(SONG_CATALOGUE_PATH);
  await mousePress("#read-again", "left", LONG_HOLD_MS + 500);
  const listRead = await waitFor(
    "the song list read again",
    async () => (await attribute("#song-search-list-read", "data-outcome")) ?? undefined,
  );
  results.longHoldReadsTheSongListAgain =
    listRead === "read" && (await hitsOn(SONG_CATALOGUE_PATH)) === listReads + 1;
  // Its note leaves on its own, out of the way of what follows.
  await gone("#song-search-list-read");

  await openSong("signal", "1019");
  await closeSong();
  await search("");
  await shown("#song-search-recent");
  results.searchKeptWhenASongOpens = same(await kept(), ["signal"]);
  results.keptSearchesUnframed =
    !(await exists("#song-search-panel.MuiPaper-root")) &&
    !((await textOf("#song-search-panel")) ?? "").includes("Recent searches");

  await click("#song-search-recent li .MuiListItemButton-root");
  await shown("#song-search-row-1019");
  results.searchAgainFromTheKeptOne =
    (await page.evaluate<string>(`document.querySelector("#song-search-input").value`)) ===
    "signal";

  await search("");
  await shown("#song-search-recent");
  await click("#song-search-recent li .MuiIconButton-root");
  await gone("#song-search-recent");
  results.searchForgotten = !(await exists("#song-search-panel"));

  // taiko.wiki's pictures first, as before the app drew any: a new install takes ABTH CDN's.
  await goTo("settings");
  await shown("#chart-source-cdn");
  results.chartSourceDefaultsToCdn =
    (await attribute("#chart-source-cdn", "aria-pressed")) === "true";
  await chooseChartSource("wiki");

  await openSong("約束", "1005");
  results.detailsOpenOnTheSongFromTheSearch =
    (await attribute("#song-details-tab-song", "aria-selected")) === "true" &&
    (await page.evaluate<boolean>(
      `document.querySelector("#song-details-song")?.hidden === false`,
    ));
  results.detailsOpenOnTheInnerChart = (await chosenChart()) === "song-details-chart-ura";
  await pictureDrawn();
  results.detailsChartsShowTheirIcons = await soon("chart icons drawn", () =>
    page.evaluate<boolean>(
      `(() => { const icons = [...document.querySelectorAll("#song-details .course-icon img")]; return icons.length === 5 && icons.every((img) => img.complete && img.naturalWidth > 0); })()`,
    ),
  );
  await click("#song-details-pictures .chart-picture-open");
  await shown("#chart-viewer img");
  await page.evaluate(
    `document.querySelector(".chart-viewer-frame").dispatchEvent(new WheelEvent("wheel", { deltaY: -300, clientX: 100, clientY: 100, bubbles: true }))`,
  );
  results.chartPictureOpensFullScreen = await soon(
    "the picture zoomed",
    async () =>
      Number(
        await page.evaluate<string>(`document.querySelector(".chart-viewer-frame").dataset.scale`),
      ) > 1,
  );
  await press("Escape");
  await gone("#chart-viewer");
  const innerAsked = await hitsOn(INNER_PICTURE);
  await click("#song-details-chart-easy");
  await shown("#song-details-no-picture");
  results.detailsShowTheChartPictures =
    innerAsked === 1 && (await textOf("#song-details-bpm")) === "BPM 120–240";
  await closeSong();
  await openSong("約束", "1005");
  await pictureDrawn();
  results.chartPictureAskedOnce = (await hitsOn(INNER_PICTURE)) === 1;
  await closeSong();

  await showDifficulty("hard");
  await openSong("約束", "1005");
  const hardChosen = (await chosenChart()) === "song-details-chart-hard";
  await closeSong();
  await showDifficulty("oni");
  results.detailsOpenOnTheShownDifficulty = hardChosen;

  // 1001's Oni chart: 700 notes over the stand-in's 120 seconds.
  await openSong("夜明け", PLAIN_CHART);
  await shown("#song-density-line");
  results.densityDrawnForAMappedChart = ((await textOf("#song-details-facts")) ?? "").includes(
    "Average 5.83 hits/s",
  );
  await closeSong();

  const peak = () => textOf("#song-density-peak");
  const chartHits = () => hitsOn(encodeURIComponent(servedChartPath(BRANCHED_CHART)));
  const publishedHits = () => hitsOn(`${ABTH_CDN_PATH}${cdnDensityPath(BRANCHED_CHART)}`);
  await openSong("約束", BRANCHED_CHART);
  await click("#song-details-chart-oni");
  await shown("#song-density-branches");
  const masterFirst = (await attribute("#song-density-branch-master", "aria-pressed")) === "true";
  const masterPeak = await peak();
  await click("#song-density-branch-normal");
  results.densityBranchesChosen =
    masterFirst &&
    (await soon("the normal branch's line", async () => (await peak()) !== masterPeak)) &&
    (await attribute("#song-density-branch-normal", "aria-pressed")) === "true";
  // Read from ABTH CDN as the song first opened above; every opening since used the numbers kept.
  const readOnce = (await publishedHits()) === 1;
  results.densityReadFromTheCdn = readOnce && (await chartHits()) === 0;
  await click("#song-details-read-chart");
  results.densityKeptAndReadAgain =
    readOnce && (await soon("the numbers read again", async () => (await publishedHits()) === 2));
  await waitFor("the chart read", async () =>
    (await attribute("#song-details-read-chart", "disabled")) === null ? true : undefined,
  );
  await closeSong();

  await openSong("ひこうき", MISCOUNTED_CHART);
  await shown("#song-density-none");
  results.densityNotDrawnWhenTheNotesDiffer = !(await exists("#song-density-line"));
  await closeSong();
  await openSong("白い季節", MISSING_CHART);
  await shown("#song-density-none");
  results.densityNotDrawnWithoutAChart = !(await exists("#song-density-line"));
  results.densityAsksEseWhereTheCdnHasNone =
    (await hitsOn(encodeURIComponent(servedChartPath(MISSING_CHART)))) === 1;
  await closeSong();

  // Drawn from TJA again: the taiko.wiki pictures read above stay until a long hold.
  await chooseChartSource("tja");
  const branchedRead = await chartHits();
  await openSong("約束", BRANCHED_CHART);
  await pictureDrawn();
  results.keptWikiPictureStaysUnderTja =
    !(await exists("#song-details-pictures img.drawn-chart")) &&
    (await chartHits()) === branchedRead;
  const readButtonReady = (label: string) =>
    waitFor(label, async () =>
      (await attribute("#song-details-read-chart", "disabled")) === null ? true : undefined,
    );
  // The reload shuts the button until it ends: a press that shut it took.
  const holdToReload = async (): Promise<LongHold> => {
    await page.evaluate(`(() => {
      const button = document.querySelector("#song-details-read-chart");
      const hold = { took: false, events: [] };
      let pressed = performance.now();
      button.addEventListener("pointerdown", () => { pressed = performance.now(); });
      for (const type of ["pointerdown", "pointerleave", "pointercancel", "pointerup"]) {
        button.addEventListener(type, () => hold.events.push(type + "@" + Math.round(performance.now() - pressed)));
      }
      new MutationObserver((records) => {
        if (records.some((record) => record.oldValue === null)) hold.took = true;
      }).observe(button, { attributeFilter: ["disabled"], attributeOldValue: true });
      window.__longHold = hold;
    })()`);
    await mousePress("#song-details-read-chart", "left", LONG_HOLD_MS + 500);
    return page.evaluate<LongHold>("window.__longHold");
  };
  // A press cut short from outside the window reloads nothing: it is pressed once more.
  const presses: LongHold[] = [];
  let chartBefore = 0;
  let publishedBefore = 0;
  let innerBefore = 0;
  while (presses.length < 2 && presses.at(-1)?.took !== true) {
    await readButtonReady("the read button ready");
    chartBefore = await chartHits();
    publishedBefore = await publishedHits();
    innerBefore = await hitsOn(INNER_PICTURE);
    presses.push(await holdToReload());
  }
  const redrawn = await chartDrawn().then(
    () => true,
    () => false,
  );
  await readButtonReady("the song reloaded");
  results.longHoldPresses = presses;
  results.longHoldRedrawsTheSong = redrawn;
  // The numbers read again from ABTH CDN, and the chart file once more for the drawing.
  results.longHoldReadsTheNumbersAndTheChartFile =
    (await chartHits()) === chartBefore + 1 && (await publishedHits()) === publishedBefore + 1;
  results.longHoldLeavesTaikoWikiPictures = (await hitsOn(INNER_PICTURE)) === innerBefore;
  await closeSong();

  const plainHits = () => hitsOn(encodeURIComponent(servedChartPath(PLAIN_CHART)));
  const plainRead = await plainHits();
  await openSong("夜明け", PLAIN_CHART);
  await pictureDrawn();
  await click("#song-details-chart-easy");
  await chartDrawn();
  results.chartDrawnFromTheTja =
    (await plainHits()) === plainRead + 1 &&
    (await hitsOn(chartPicturePath("1001", "easy", 1))) === 0;
  await closeSong();
  await openSong("夜明け", PLAIN_CHART);
  await click("#song-details-chart-easy");
  await chartDrawn();
  results.drawnChartKept = (await plainHits()) === plainRead + 1;
  await closeSong();

  await openSong("白い季節", MISSING_CHART);
  await shown("#song-details-no-tja");
  results.noTjaFallsBackWithANotice = await exists("#song-details-no-picture");
  await closeSong();
  await openSong("ひこうき", MISCOUNTED_CHART);
  await chartDrawn();
  results.differingChartDrawnWithANote = await soon("the line under the drawing", () =>
    exists("#song-details-chart-differs"),
  );
  await closeSong();

  // ABTH CDN once more, as a new install has it: its drawing, asking ESE for no chart file.
  await chooseChartSource("cdn");
  const cdnHits = () => hitsOn(`${ABTH_CDN_PATH}${cdnChartPath(PLAIN_CHART, "oni")}`);
  const plainBefore = await plainHits();
  await openSong("夜明け", PLAIN_CHART);
  results.cdnDrawingShown = await soon("ABTH CDN's drawing", () =>
    page.evaluate<boolean>(
      `[...document.querySelectorAll("#song-details-pictures img.drawn-chart")].some((img) => img.complete && img.naturalHeight === ${CDN_DRAWING_HEIGHT})`,
    ),
  );
  await closeSong();
  await openSong("夜明け", PLAIN_CHART);
  await chartDrawn();
  results.cdnDrawingKept = (await cdnHits()) === 1 && (await plainHits()) === plainBefore;
  await closeSong();
  await openSong("白い季節", MISSING_CHART);
  await shown("#song-details-no-cdn");
  results.cdnLackingFallsBackWithANotice =
    (await exists("#song-details-no-picture")) && !(await exists("#song-details-no-tja"));
  await closeSong();

  results.fiveChartsInOneRowOnAPhone = await atSize(
    NARROW_PHONE.width,
    NARROW_PHONE.height,
    async () => {
      // A phone's scroll bar floats over the page; the desktop's would take a drawn chart's column.
      await page.send("Emulation.setScrollbarsHidden", { hidden: true });
      try {
        await openSong("約束", "1005");
        const tops = await page.evaluate<number[]>(
          `[...document.querySelectorAll("#song-details-charts button")].map((button) => Math.round(button.getBoundingClientRect().top))`,
        );
        await closeSong();
        return tops.length === 5 && new Set(tops).size === 1;
      } finally {
        await page.send("Emulation.setScrollbarsHidden", { hidden: false });
      }
    },
  );

  results.detailsCloseOnlyWithAPointer =
    (await exists("#song-search-input")) &&
    (await atSize(PHONE_TALL.width, PHONE_TALL.height, async () => {
      await touchEmulated(true);
      try {
        await openSong("signal", "1019");
        const closeDrawn = await exists("#song-details-close");
        await press("Escape");
        await gone("#song-details");
        return !closeDrawn;
      } finally {
        await touchEmulated(false);
      }
    }));

  // Past the left edge a swipe right is the details' own: on their first page it turns nothing.
  results.noMenuBySwipesPastTheDetailsEdge = await atSize(
    PHONE_TALL.width,
    PHONE_TALL.height,
    async () => {
      await touchEmulated(true);
      try {
        await openSong("signal", "1019");
        await swipe({ x: MENU_EDGE_PX + 40, y: 420 }, { x: 260, y: 430 });
        await settle();
        const songKept = (await attribute("#song-details-tab-song", "aria-selected")) === "true";
        const noMenu = !(await menuOpen());
        await press("Escape");
        await gone("#song-details");
        return songKept && noMenu;
      } finally {
        await touchEmulated(false);
      }
    },
  );

  results.menuSwipesOverTheDetails = await atSize(PHONE_TALL.width, PHONE_TALL.height, async () => {
    await touchEmulated(true);
    try {
      await openSong("signal", "1019");
      await swipe({ x: MENU_EDGE_PX / 2, y: 420 }, { x: 200, y: 430 });
      const menuOnTop = await soon("the menu over the details", async () => {
        const drawn = await page.evaluate<boolean>(
          `(document.elementFromPoint(40, 420)?.closest(".MuiDrawer-paper") ?? null) !== null`,
        );
        return (await menuOpen()) && drawn;
      });
      await settle();
      await swipe({ x: 200, y: 420 }, { x: 60, y: 425 });
      const menuShut = await soon("the menu shut", async () => !(await menuOpen()));
      await settle();
      const detailsKept = await exists("#song-details-title");
      await press("Escape");
      await gone("#song-details");
      return allHeld("menuSwipesOverTheDetails", { menuOnTop, menuShut, detailsKept });
    } finally {
      await touchEmulated(false);
    }
  });

  await search("signal");
  await click("#song-search-leave");
  await gone("#song-search-panel");
  results.searchLeftByItsArrow =
    (await page.evaluate<boolean>(
      `(document.querySelector("#profile")?.getClientRects().length ?? 0) > 0`,
    )) &&
    (await page.evaluate<string>(`document.querySelector("#song-search-input").value`)) === "";
  results.shareBackOnceTheSearchIsLeft = await soon(
    "the share button back in its room",
    async () =>
      (await seen("#overview-share")) &&
      Math.abs((await boxOf("#overview-share")).right - shareAtRest.right) <= 1,
  );

  results.portraitCloseToItsPlateOnAPhone = await atSize(PHONE_TALL.width, PHONE_TALL.height, () =>
    soon("the plate's empty top under the portrait", async () => {
      const myDon = await boxOf("#my-don");
      const plate = await boxOf("#title-plate");
      const panel = await boxOf("#score-panel");
      // The stand-in plate's tab is the first thing it draws under the portrait.
      const drawnTop = plate.top + (plate.height * TITLE_PLATE.tabTop) / TITLE_PLATE.height;
      const footIsThePortraits = await page.evaluate<boolean>(
        `(document.elementFromPoint(${myDon.left + myDon.width / 2}, ${myDon.bottom - 2})?.closest("#costume-open") ?? null) !== null`,
      );
      return (
        plate.top < myDon.bottom &&
        Math.abs(drawnTop - myDon.bottom - (panel.top - plate.bottom)) <= 2 &&
        footIsThePortraits
      );
    }),
  );
}

export const SONG_SEARCH_SECTION: LaneSection = {
  name: "song-search",
  phase: "signedIn",
  lane: "songs",
  keys: songSearchKeys,
  run: songSearch,
};
