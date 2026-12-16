import { describe, expect, test } from "bun:test";

import { pageWaiting } from "../src/app/page-waiting";
import { PAGES, type Page } from "../src/navigation/pages";
import type { PageState } from "../src/pages/page-model";
import { PAGE_MODELS, PAGE_REGISTRY } from "../src/pages/registry";

/** A page's state with only what a test names; each read records itself in `calls`. */
function pageState(overrides: Record<string, unknown> = {}) {
  const calls: string[] = [];
  const call =
    (name: string, answer: unknown = undefined) =>
    () => {
      calls.push(name);
      return answer;
    };
  const reads = (name: string) => ({
    load: call(`${name}.load`),
    read: call(`${name}.read`, Promise.resolve()),
    markStale: call(`${name}.markStale`),
    reading: false,
    canRead: true,
  });
  const state = {
    writing: false,
    session: {
      screen: { name: "profile" },
      myPageInView: false,
      read: call("myPage.read", Promise.resolve(true)),
    },
    scores: { ...reads("scores"), view: { scores: [] }, song: null, progress: null },
    ratingData: { ...reads("ratingData"), data: null, failure: null },
    catalogue: {
      state: "ready",
      readIfFailed: call("songList.readIfFailed"),
      readWhole: call("songList.readWhole", Promise.resolve()),
    },
    listed: { charts: [] },
    editor: { ...reads("costume"), step: { name: "editing" }, dropEdits: call("costume.drop") },
    favorites: {
      ...reads("favorites"),
      step: { name: "ready" },
      dropEdits: call("favorites.drop"),
    },
    gameSettings: {
      ...reads("gameSettings"),
      step: { name: "ready" },
      dropEdits: call("gameSettings.drop"),
    },
    scoresLook: { reset: call("scoresLook.reset") },
    keptSets: { reload: call("sets.reload") },
    keptSearches: { reload: call("searches.reload") },
    songSearchOpen: false,
    titleEditor: { dropEdits: call("title.drop"), forgetList: call("titles.forget") },
    nameEditor: { dropEdits: call("name.drop") },
    pickable: { markStale: call("pickable.markStale") },
    lane: {
      readAgain: (kinds: readonly string[]) => calls.push(`pictures.readAgain ${kinds.join(" ")}`),
    },
    ...overrides,
  } as unknown as PageState;
  return { state, calls };
}

describe("PAGE_MODELS", () => {
  test("lists every page in the navigation by its own name", () => {
    for (const page of PAGES) {
      expect(PAGE_MODELS[page].label).toBe(`nav.${page}`);
    }
  });

  test("gives each page's entry in the registry that page's own model", () => {
    for (const page of PAGES) {
      const { label, waits, reading, readAgain } = PAGE_MODELS[page];
      expect(PAGE_REGISTRY[page]).toMatchObject({ label, waits, reading, readAgain });
    }
  });

  test("reads a day-old song list again on Read again only where a page names songs", () => {
    const naming = PAGES.filter((page) => PAGE_MODELS[page].namesSongs);
    expect(naming).toEqual(["overview", "scores", "rating", "knowYourself", "favorites"]);
  });

  test("reads the song list once a page that shows it opens", () => {
    const showing = PAGES.filter((page) => PAGE_MODELS[page].needsSongs);
    expect(showing).toEqual(["scores", "rating", "knowYourself", "favorites"]);
  });

  type OpensCase = [page: Page, reads: readonly string[]];
  test.each<OpensCase>([
    ["overview", ["searches.reload"]],
    ["scores", ["scores.load", "sets.reload"]],
    ["rating", ["scores.load", "ratingData.load"]],
    ["knowYourself", ["scores.load", "songList.readIfFailed", "sets.reload", "ratingData.load"]],
    ["costume", []],
    ["nameTitle", []],
    ["favorites", ["sets.reload"]],
    ["gameSettings", []],
    ["settings", []],
  ])("opens %s with the reads it shows: %p", (page, reads) => {
    const { state, calls } = pageState();

    for (const load of PAGE_MODELS[page].opens?.(state) ?? []) {
      load();
    }

    expect(calls).toEqual([...reads]);
  });

  test("waits on Rating's first visit until its data is read, or has failed", () => {
    const rating = PAGE_MODELS.rating;

    expect(rating.waits(pageState().state)).toBe(true);
    expect(
      rating.waits(pageState({ ratingData: { data: null, failure: "unreachable" } }).state),
    ).toBe(false);
  });

  test("starts an editor's first read only while it is unread and no write runs", () => {
    const unread = { step: { name: "unread" }, read: () => Promise.resolve() };

    expect(PAGE_MODELS.costume.firstRead?.(pageState({ editor: unread }).state)).toBe(unread.read);
    expect(
      PAGE_MODELS.costume.firstRead?.(pageState({ editor: unread, writing: true }).state),
    ).toBeNull();
    expect(PAGE_MODELS.costume.firstRead?.(pageState().state)).toBeNull();
    expect(PAGE_MODELS.gameSettings.firstRead?.(pageState({ gameSettings: unread }).state)).toBe(
      unread.read,
    );
    expect(
      PAGE_MODELS.gameSettings.firstRead?.(
        pageState({ gameSettings: unread, writing: true }).state,
      ),
    ).toBeNull();
  });

  type EditorPageCase = [page: Page, editor: "editor" | "favorites" | "gameSettings"];
  test.each<EditorPageCase>([
    ["costume", "editor"],
    ["favorites", "favorites"],
    ["gameSettings", "gameSettings"],
  ])("leaves %s drawn while it reads behind what an earlier launch kept", (page, editor) => {
    const model = PAGE_MODELS[page];
    const read = (kept: boolean) =>
      pageState({ [editor]: { step: { name: "loading" }, reading: true, kept } }).state;

    expect(model.reading(read(false))).toBe(true);
    expect(model.readsBehind?.(read(false))).toBe(false);
    expect(model.reading(read(true))).toBe(false);
    expect(model.readsBehind?.(read(true))).toBe(true);
    expect(model.readsBehind?.(pageState().state)).toBe(false);
  });

  test("leaves the pages that read nothing behind what was kept without saying so", () => {
    expect(PAGES.filter((page) => PAGE_MODELS[page].readsBehind !== undefined)).toEqual([
      "costume",
      "favorites",
      "gameSettings",
    ]);
  });

  type ReadAgainCase = [page: Page, reads: readonly string[]];
  test.each<ReadAgainCase>([
    ["overview", ["myPage.read"]],
    ["scores", ["scores.read"]],
    ["rating", ["scores.read", "ratingData.read"]],
    ["knowYourself", ["scores.read"]],
    ["costume", ["costume.read"]],
    ["nameTitle", ["myPage.read", "titles.forget"]],
    ["favorites", ["pickable.markStale", "favorites.read"]],
    ["gameSettings", ["gameSettings.read"]],
    ["settings", ["myPage.read"]],
  ])("reads again on %s what it shows, each once: %p", async (page, reads) => {
    const { state, calls } = pageState();

    await PAGE_MODELS[page].readAgain(state);
    await Promise.resolve();

    expect(calls).toEqual([...reads]);
  });

  test("turns Rating's button for its rating data too, yet waits only for its scores", () => {
    const { state } = pageState({
      scores: { reading: false, canRead: true },
      ratingData: { reading: true },
    });

    expect(PAGE_MODELS.rating.follows?.(state)).toEqual({ reading: true, canRead: true });
  });

  test("drops only a page's own edits as another page opens", () => {
    const { state, calls } = pageState();

    for (const page of PAGES) {
      for (const drop of PAGE_MODELS[page].leaves?.(state) ?? []) {
        drop();
      }
    }

    expect(calls).toEqual([
      "scoresLook.reset",
      "costume.drop",
      "title.drop",
      "name.drop",
      "favorites.drop",
      "gameSettings.drop",
    ]);
  });

  test("asks before reading every score again only where some are kept", () => {
    const kept = pageState({ scores: { view: { scores: [{}] } } }).state;
    const none = pageState().state;

    expect(PAGE_MODELS.scores.readsEvery?.(kept)).toMatchObject({ asks: true });
    expect(PAGE_MODELS.scores.readsEvery?.(kept).can(kept)).toBe(true);
    expect(PAGE_MODELS.scores.readsEvery?.(none).can(none)).toBe(false);
  });

  test("reads taiko.wiki's whole song list again at once while the song search stands open", async () => {
    const { state, calls } = pageState({ songSearchOpen: true });
    const every = PAGE_MODELS.overview.readsEvery?.(state);

    expect(every?.asks).toBe(false);
    expect(every?.can(state)).toBe(true);
    await every?.read(state);
    expect(calls).toEqual(["songList.readWhole"]);
  });

  type PicturesCase = [page: Page, kinds: string];

  test.each<PicturesCase>([
    ["overview", "myDon titlePlate scorePanel medalPlate rankIcon crownIcon"],
    ["costume", "costumeItem"],
    ["nameTitle", "titlePlate"],
  ])("asks, then reads the %s page's pictures again from Hiroba: %s", async (page, kinds) => {
    const { state, calls } = pageState();
    const every = PAGE_MODELS[page].readsEvery?.(state);

    expect(every?.asks).toBe(true);
    expect(every?.can(state)).toBe(true);
    await every?.read(state);
    expect(calls).toEqual([`pictures.readAgain ${kinds}`]);
  });

  test("reads nothing again by a long hold on the other pages", () => {
    const { state } = pageState();

    expect(PAGES.filter((page) => PAGE_MODELS[page].readsEvery?.(state) === undefined)).toEqual([
      "rating",
      "knowYourself",
      "favorites",
      "gameSettings",
      "settings",
    ]);
  });
});

describe("pageWaiting", () => {
  type WaitingCase = [
    screen: "checking" | "reading" | "profile" | "readFailed" | "signedOut",
    standsAlone: boolean,
    firstRead: boolean,
    reading: boolean,
    waits: boolean,
    holds: boolean,
  ];
  test.each<WaitingCase>([
    ["checking", false, false, false, true, false],
    ["reading", false, false, false, true, false],
    ["profile", false, true, false, true, false],
    ["profile", false, false, true, true, true],
    ["profile", false, false, false, false, true],
    ["readFailed", false, false, false, false, false],
    ["signedOut", false, false, false, false, false],
    ["reading", true, true, true, false, false],
  ])(
    "on %s, standing alone %p, first read %p, reading %p: waits %p, holds %p",
    (screen, standsAlone, firstRead, reading, waits, holds) => {
      expect(pageWaiting(screen, standsAlone, firstRead, reading)).toEqual({ waits, holds });
    },
  );
});
