import { existsSync, readFileSync } from "node:fs";
import { CONTROL } from "../mock-controls";
import { INITIAL_PROFILE, OWNED_TITLES } from "../mock-profile";
import { type App, launch, stop } from "./app";
import {
  en,
  HIROBA,
  IN_THE_BREAK,
  KEPT_PROFILE_FILE,
  MEDAL_PLATE,
  NOON_JST,
  OFFSITE_HOST,
  OUT_OF_REACH,
  PANEL_ART,
  REFUSING_HOST,
  SESSION_FILE,
} from "./config";
import type { AfterSection, Ctx, LaneSection } from "./context";
import { costumeHelpers, type HistoryEntry } from "./costume-helpers";
import { pageHelpers, same, waitFor, waitForSeen } from "./harness";
import { readMyPageAgain } from "./my-page-reads";
import { overviewHelpers } from "./overview";
import {
  editorHits,
  hitsOn,
  iconsSettled,
  medalPlatesSettled,
  myDonsAsked,
  myDonsSettled,
  myPageHits,
  platesAsked,
  platesSettled,
  previewQueries,
  requestLog,
  resetLog,
  START,
  savedCostume,
  sentAsPlanned,
  thumbs,
  thumbsSettled,
} from "./stand-in";

export function sessionHelpers(ctx: Ctx) {
  const panelArtShownOn = (app: App) =>
    waitForSeen(
      "score panel picture",
      app.page,
      async () =>
        (await app.page.evaluate<boolean>(
          `document.querySelector("#score-panel-image") !== null`,
        )) || undefined,
    );

  // The launch's read is the session's first, which renews nothing.
  const myDonShownOn = (app: App) =>
    waitForSeen(
      "My Don picture",
      app.page,
      async () =>
        (await app.page.evaluate<boolean>(`document.querySelector("#my-don-image") !== null`)) ||
        undefined,
    );

  const medalPlateShown = async () => {
    await ctx.app.page.evaluate(
      `document.querySelector("#medal").scrollIntoView({ block: "center" })`,
    );
    await waitForSeen(
      "medal plate picture",
      ctx.app.page,
      async () =>
        (await ctx.app.page.evaluate<boolean>(
          `document.querySelector("#medal-plate-image") !== null`,
        )) || undefined,
    );
    const fetched = await medalPlatesSettled();
    await ctx.app.page.evaluate("window.scrollTo(0, 0)");
    return fetched;
  };

  const shownOnReopen = (selector: string) =>
    ctx.app.page.evaluate<boolean>(`document.querySelector(${JSON.stringify(selector)}) !== null`);

  const signOut = async () => {
    await ctx.app.goTo("settings");
    const offered = (await ctx.app.textOf("#sign-out")) === "Sign out";
    await ctx.app.click("#sign-out");
    await ctx.app.until(en.t("signOut.body"));
    await ctx.app.click("#sign-out-cancel");
    const cancelled = await ctx.app.page.evaluate<boolean>("window.abth.isSignedIn()");
    await waitFor(
      "the question gone",
      async () => !(await shownOnReopen("#sign-out-dialog")) || undefined,
    );
    await ctx.app.click("#sign-out");
    await ctx.app.click("#sign-out-confirm");
    await ctx.app.until("Sign in to Hiroba");
    return offered && cancelled && (await ctx.app.textOf("main h1")) === "Overview";
  };

  return { panelArtShownOn, myDonShownOn, medalPlateShown, shownOnReopen, signOut };
}

const sessionExpiryKeys = [
  "sessionGoneBeforeSaveSendsNothing",
  "sessionLossLandsOnTheSignIn",
  "sessionGoneAfterSaveIsDroppedAndTheEditorShowsTheSet",
  "lostSessionHandled",
  "cancelHandled",
  "refusalNamed",
  "refuserEndsTheAttempt",
  "signInThroughAPopup",
  "signInForgetsThePictures",
  "signInForgetsTheCostumePreview",
  "sessionKept",
] as const;

async function sessionExpiry(ctx: Ctx) {
  const { results, tokens } = ctx;
  const { click, clickButton, goTo, page, until } = ctx.app;
  const { exists, fabState } = pageHelpers(page);
  const { bridgeChange, inStep, openFreshEditor, previewOtherThan } = costumeHelpers(ctx.app);

  // A plate is kept once a later read finds its session alive: what follows needs it kept.
  await goTo("overview");
  const readsBeforeConfirming = await myPageHits();
  await click("#read-again");
  await waitFor("the plates confirmed", async () =>
    (await myPageHits()) > readsBeforeConfirming &&
    same(await fabState(), { shut: false, spinning: false })
      ? true
      : undefined,
  );
  await openFreshEditor();
  const postsBeforeExpiry = await hitsOn("/ajax/check_ip_kisekae.php");
  await click("#swatch-colorFace-9");
  await fetch(`${HIROBA}${CONTROL.expire}`);
  await Bun.sleep(100);
  await click("#costume-save");
  await until(en.t("write.sessionGone"));
  results.sessionGoneBeforeSaveSendsNothing =
    (await hitsOn("/ajax/check_ip_kisekae.php")) === postsBeforeExpiry &&
    (await exists("#sign-in")) &&
    !(await page.evaluate<boolean>("window.abth.isSignedIn()"));
  // Lost on the Costume page, the session leaves the sign-in card alone, on the Overview.
  results.sessionLossLandsOnTheSignIn =
    (await waitFor(
      "the sign-in on the Overview",
      async () => (await ctx.app.textOf("main h1")) === "Overview" || undefined,
    )) &&
    !(await exists("nav")) &&
    (await exists("#sign-in-card #sign-in"));

  await click("#sign-in");
  await until("サンプルどん");
  tokens.push(await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text());
  await fetch(`${HIROBA}${CONTROL.expireOnSave}`);
  const afterSave = await bridgeChange({ ...START, colorFace: 7 });
  const droppedAfterSave =
    afterSave.kind === "sessionGone" &&
    afterSave.writeMayHaveHappened === true &&
    !(await page.evaluate<boolean>("window.abth.isSignedIn()"));
  await click("#read-again");
  await until(en.t("failure.notSignedIn"));
  await click("#sign-in");
  await until("サンプルどん");
  tokens.push(await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text());
  const editorAfterTheLostSave = await page.evaluate<{ ok: boolean; value?: { state: unknown } }>(
    "window.abth.openCostumeEditor()",
  );
  results.sessionGoneAfterSaveIsDroppedAndTheEditorShowsTheSet =
    droppedAfterSave &&
    editorAfterTheLostSave.ok &&
    same(editorAfterTheLostSave.value?.state, { ...START, colorFace: 7 });
  // The checks after the reopen start from the set the lost save left.
  await fetch(`${HIROBA}${CONTROL.state}?reset=1&color_face=7`);

  await fetch(`${HIROBA}${CONTROL.expire}`);
  await click("#read-again");
  await until(en.t("failure.loggedOut"));
  results.lostSessionHandled = true;

  await click("#sign-in");
  await Bun.sleep(300);
  await clickButton("Cancel sign-in");
  await until("Sign-in was cancelled.");
  results.cancelHandled = true;

  await fetch(`${HIROBA}${CONTROL.offsite}?on=1`);
  await click("#sign-in");
  await until(en.t("signIn.refused", { host: OFFSITE_HOST }));
  await fetch(`${HIROBA}${CONTROL.offsite}?on=0`);
  results.refusalNamed = true;

  // A service that refuses embedded browsers is never loaded: its popup ends the attempt. The
  // stand-in's entry page is http, so no browser opens here.
  await fetch(`${HIROBA}${CONTROL.refuser}?on=1`);
  await click("#sign-in");
  await until(en.t("signIn.refuser", { host: REFUSING_HOST }));
  await fetch(`${HIROBA}${CONTROL.refuser}?on=0`);
  results.refuserEndsTheAttempt = true;

  await page.evaluate(
    `(() => { window.firstCard = null; const observer = new MutationObserver(() => { if (document.querySelector("#profile") === null) return; window.firstCard = ["#title-plate-image", "#my-don-image"].map((selector) => document.querySelector(selector) !== null); observer.disconnect(); }); observer.observe(document.body, { childList: true, subtree: true }); })()`,
  );
  // This sign-in finishes in a popup, as some services' do: it must share the sign-in's session.
  await fetch(`${HIROBA}${CONTROL.popup}?on=1`);
  await click("#sign-in");
  await until("サンプルどん");
  const popup = (await (await fetch(`${HIROBA}${CONTROL.popup}?on=0`)).json()) as {
    signIns: number;
  };
  results.signInThroughAPopup = popup.signIns === 1;
  await waitForSeen(
    "My Don picture",
    page,
    async () => (await exists("#my-don-image")) || undefined,
  );
  results.signInForgetsThePictures =
    same(await page.evaluate("window.firstCard"), [false, false]) &&
    (await exists("#title-plate-image"));
  // Forgotten, the preview is asked of Hiroba again: the shell shows one it holds with no request.
  const previewsBefore = (await previewQueries()).length;
  await goTo("costume");
  await inStep("editing");
  await previewOtherThan(null);
  results.signInForgetsTheCostumePreview = (await previewQueries()).length > previewsBefore;
  await goTo("overview");
  const kept = (await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text()).trim();
  tokens.push(kept);
  results.sessionKept =
    existsSync(SESSION_FILE) && readFileSync(SESSION_FILE, "utf8").includes(kept);
}

const offlineKeys = [
  "offlineOpensOnTheKeptProfile",
  "offlineSaysWhenItWasRead",
  "offlineKeptPicturesShown",
  "offlineLeavesTheMedalOut",
  "offlineReadAgainKeepsTheKeptProfile",
  "onlineReadPutsTheKeptProfileAway",
] as const;

/** The grey line's words before and after the time it names. */
const [LAST_READ_BEFORE = "", LAST_READ_AFTER = ""] = en
  .t("profile.lastRead", { time: "\u0000" })
  .split("\u0000");

/** A launch with Hiroba and its picture host out of reach opens on my page as last read. */
async function offline(ctx: Ctx) {
  const { results } = ctx;
  await stop(ctx.app);
  let running = await launch({
    now: NOON_JST,
    env: { ABTH_DEV_HIROBA_ORIGIN: OUT_OF_REACH, ABTH_DEV_IMG_ORIGIN: OUT_OF_REACH },
  });
  ctx.app = running;
  const offlinePage = pageHelpers(running.page);
  await offlinePage.shown("#profile-kept");
  results.offlineOpensOnTheKeptProfile =
    (await running.textOf("#read-failure"))?.startsWith(en.t("failure.unreachable")) === true &&
    ((await running.textOf("#profile")) ?? "").includes(INITIAL_PROFILE.nickname) &&
    !(await offlinePage.exists("#sign-in"));
  const line = (await running.textOf("#profile-kept")) ?? "";
  results.offlineSaysWhenItWasRead =
    line.startsWith(LAST_READ_BEFORE) &&
    line.endsWith(LAST_READ_AFTER) &&
    line.length > LAST_READ_BEFORE.length + LAST_READ_AFTER.length;
  for (const picture of ["#title-plate-image", "#my-don-image"]) {
    await waitForSeen(
      picture,
      running.page,
      async () => (await offlinePage.exists(picture)) || undefined,
    );
  }
  results.offlineKeptPicturesShown = true;
  results.offlineLeavesTheMedalOut = !(await offlinePage.exists("#medal"));
  await running.click("#read-again");
  await Bun.sleep(300);
  await offlinePage.settled();
  results.offlineReadAgainKeepsTheKeptProfile =
    (await offlinePage.exists("#profile-kept")) && (await offlinePage.exists("#read-failure"));

  await stop(running);
  running = await launch({ now: NOON_JST });
  ctx.app = running;
  const onlinePage = pageHelpers(running.page);
  await running.until(INITIAL_PROFILE.nickname);
  await onlinePage.settled();
  results.onlineReadPutsTheKeptProfileAway =
    (await onlinePage.exists("#profile")) &&
    !(await onlinePage.exists("#profile-kept")) &&
    !(await onlinePage.exists("#read-failure"));
}

const reopenKeys = [
  "signedInAfterReopen",
  "overviewDrawnBeforeMyPageAnswers",
  "backgroundReadSaid",
  "detailsReopenedOnTheSameChartAndTab",
  "scoresDrawnBeforeMyPageAnswers",
  "ownPlateDrawnBeforeMyPageAnswers",
  "readsOnReopen",
  "editorNotReadOnReopen",
  "plateOncePerDevice",
  "scorePanelOncePerDevice",
  "legendIconsOncePerDevice",
  "myDonOncePerLaunch",
  "medalPlateOncePerDevice",
  "breakSendsNothing",
  "titleAndNameBreakSendNothing",
  "historyKeptAcrossRelaunch",
  "editorReadOnceOnReopen",
  "thumbnailsOncePerDevice",
  "signOutHandled",
] as const;

async function reopen(ctx: Ctx) {
  let running = ctx.app;
  const { results, state } = ctx;
  const { historyNow, showPartOn } = costumeHelpers(running);
  const { legendIconsShownOn } = overviewHelpers(running);
  const { medalPlateShown, myDonShownOn, panelArtShownOn, shownOnReopen, signOut } =
    sessionHelpers(ctx);

  // A new title just before the app closes: its plate is fetched once.
  const plateNow = () => pageHelpers(ctx.app.page).attribute("#title-plate-image", "src");
  const plateBefore = await plateNow();
  await fetch(`${HIROBA}${CONTROL.variant}?title=other`);
  await readMyPageAgain(running.page);
  const plate = await waitForSeen("the new title's plate", running.page, async () => {
    const shown = await plateNow();
    return shown === null || shown === plateBefore ? undefined : shown;
  });
  await panelArtShownOn(running);
  const panelArtFetches = await hitsOn(PANEL_ART);
  await legendIconsShownOn(running);
  const historyBeforeReopen = await historyNow();
  state.historyBeforeReopen = historyBeforeReopen;
  const readsBeforeReopen = await myPageHits();
  const editorReadsBeforeReopen = await editorHits();
  const [iconFetches, platesSettledBefore, myDonsBeforeReopen, medalPlatesBeforeReopen, thumbs] =
    await Promise.all([
      iconsSettled(),
      platesSettled(),
      myDonsSettled(),
      medalPlatesSettled(),
      thumbsSettled(),
    ]);
  const platesBeforeReopen = platesSettledBefore.length;
  const thumbsBeforeReopen = thumbs.length;
  // A song's details left open on its Scores tab and on a chart the player picked.
  const detailsState = (page: App["page"]) =>
    page.evaluate<string>(
      `(document.querySelector("#song-details-charts [aria-pressed=true]")?.id ?? "none") + "/" + document.querySelector("#song-details-tab-scores")?.getAttribute("aria-selected")`,
    );
  await running.page.evaluate(
    `(() => { const input = document.querySelector("#song-search-input"); input.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, "signal"); input.dispatchEvent(new Event("input", { bubbles: true })); })()`,
  );
  await waitFor(
    "a song found",
    async () =>
      (await pageHelpers(running.page).exists("#song-search-row-1019 button")) || undefined,
  );
  await running.click("#song-search-row-1019 button");
  await waitFor(
    "its details",
    async () =>
      (await pageHelpers(running.page).exists("#song-details-charts [aria-pressed=false]")) ||
      undefined,
  );
  await running.page.evaluate(
    `document.querySelector("#song-details-charts [aria-pressed=false]").click()`,
  );
  await running.click("#song-details-tab-scores");
  const detailsLeftOpen = await detailsState(running.page);
  await stop(running);
  // My page goes unanswered until the pages have shown they draw what the device kept.
  await fetch(`${HIROBA}${CONTROL.holdRead}?on=1`);
  running = await launch({ now: IN_THE_BREAK });
  ctx.app = running;
  const reopened = pageHelpers(running.page);
  await running.until("サンプルどん");
  results.signedInAfterReopen = true;
  results.backgroundReadSaid = await reopened.exists("#background-read");
  await waitFor("my page asked", async () => (await myPageHits()) > readsBeforeReopen || undefined);
  results.overviewDrawnBeforeMyPageAnswers =
    (await reopened.exists("#profile")) &&
    !(await reopened.exists("#profile-kept")) &&
    !(await reopened.exists("#page-skeleton")) &&
    (await reopened.attribute("#page-shut", "inert")) === null &&
    !(await reopened.exists("#medal"));
  await reopened.shown("#song-details-charts");
  results.detailsReopenedOnTheSameChartAndTab =
    detailsLeftOpen.endsWith("/true") &&
    !detailsLeftOpen.startsWith("none") &&
    (await detailsState(running.page)) === detailsLeftOpen;
  await running.click("#song-details-close");
  await waitFor("the details closed", async () =>
    (await reopened.exists("#song-details")) ? undefined : true,
  );
  await running.goTo("scores");
  await reopened.shown("#scores-page");
  results.scoresDrawnBeforeMyPageAnswers =
    !(await reopened.exists("#page-skeleton")) && (await myPageHits()) === readsBeforeReopen + 1;
  await running.goTo("overview");
  results.ownPlateDrawnBeforeMyPageAnswers =
    (await waitForSeen(
      "title plate picture",
      running.page,
      async () => (await plateNow()) ?? undefined,
    )) === plate && (await myPageHits()) === readsBeforeReopen + 1;
  await fetch(`${HIROBA}${CONTROL.holdRead}?on=0`);
  await reopened.shown("#medal");
  results.readsOnReopen = (await myPageHits()) - readsBeforeReopen;
  await Bun.sleep(1000);
  results.editorNotReadOnReopen = (await editorHits()) === editorReadsBeforeReopen;
  await waitForSeen(
    "title plate picture",
    running.page,
    async () =>
      (await running.page.evaluate<boolean>(
        `document.querySelector("#title-plate-image") !== null`,
      )) || undefined,
  );
  results.plateOncePerDevice = (await platesSettled()).length === platesBeforeReopen;

  await panelArtShownOn(running);
  results.scorePanelOncePerDevice = (await hitsOn(PANEL_ART)) === panelArtFetches;
  await legendIconsShownOn(running);
  results.legendIconsOncePerDevice = (await iconsSettled()) === iconFetches;

  // The launch's read of my page asks for it anew, for a costume changed at the arcade.
  await myDonShownOn(running);
  results.myDonOncePerLaunch = (await myDonsSettled()) === myDonsBeforeReopen + 1;

  results.medalPlateOncePerDevice = (await medalPlateShown()) === medalPlatesBeforeReopen;
  await resetLog();
  const inTheBreak = await running.page.evaluate(
    `window.abth.changeCostume(${JSON.stringify({ expected: { ...START, colorFace: 7 }, target: START })})`,
  );
  results.breakSendsNothing =
    same(inTheBreak, { kind: "maintenance" }) && same(await requestLog(), []);
  const titleInTheBreak = await running.page.evaluate(
    `window.abth.changeTitle(${JSON.stringify({ expected: { title: INITIAL_PROFILE.title }, target: { id: 102, title: OWNED_TITLES[1]?.label } })})`,
  );
  const nameInTheBreak = await running.page.evaluate(
    `window.abth.changeName(${JSON.stringify({ expected: { nickname: INITIAL_PROFILE.nickname }, target: { nickname: "あたらしい" } })})`,
  );
  results.titleAndNameBreakSendNothing =
    same(titleInTheBreak, { kind: "maintenance" }) &&
    same(nameInTheBreak, { kind: "maintenance" }) &&
    same(await requestLog(), []);

  await running.goTo("costume");
  await waitFor("history button enabled", async () =>
    (await running.page.evaluate<boolean>(
      `document.querySelector("#costume-history")?.disabled === false`,
    ))
      ? true
      : undefined,
  );
  results.historyKeptAcrossRelaunch =
    historyBeforeReopen.length > 0 &&
    same(
      await running.page.evaluate<HistoryEntry[]>("window.abth.costumeHistory()"),
      historyBeforeReopen,
    );
  results.editorReadOnceOnReopen = (await editorHits()) === editorReadsBeforeReopen + 1;
  await waitFor(
    "Mascot tile",
    async () => (await shownOnReopen("#costume-part-costume1")) || undefined,
  );
  await showPartOn(running, "costume1");
  await waitForSeen(
    "Mascot #4 picture",
    running.page,
    async () => (await shownOnReopen("#item-costume1-4 img")) || undefined,
  );
  await running.click("#costume-part-costume2");
  await waitForSeen(
    "Head #21 picture",
    running.page,
    async () => (await shownOnReopen("#item-costume2-21 img")) || undefined,
  );
  results.thumbnailsOncePerDevice = (await thumbsSettled()).length === thumbsBeforeReopen;
  await running.goTo("overview");

  results.signOutHandled = (await signOut()) && !existsSync(SESSION_FILE);
}

const signedOutReopenKeys = [
  "signedOutAfterReopen",
  "signedOutWritesSendNothing",
  "writesOpenOnAFlaglessLaunch",
  "writeSentWithNoFlag",
  "picturesSurviveSignOut",
  "medalPlateSurvivesSignOut",
  "scorePanelSurvivesSignOut",
  "legendIconsSurviveSignOut",
  "myDonFetchedOnceAtSignIn",
  "playerPicturesKeptAtSignOut",
  "historyKeptAcrossSignOutAndIn",
  "historyPickShowsThePictureAtOnceAsksNothing",
  "signOutForgetsTheKeptProfile",
] as const;

async function signedOutReopen(ctx: Ctx) {
  let running = ctx.app;
  const { results, state, tokens } = ctx;
  const { legendIconsShownOn } = overviewHelpers(running);
  const { medalPlateShown, myDonShownOn, panelArtShownOn, shownOnReopen, signOut } =
    sessionHelpers(ctx);
  const { historyBeforeReopen } = state;

  const panelArtFetches = await hitsOn(PANEL_ART);
  const iconFetches = await iconsSettled();
  const readsBeforeSecondReopen = await myPageHits();
  await stop(running);
  running = await launch({ now: NOON_JST });
  ctx.app = running;
  await running.until("Sign in to Hiroba");
  await Bun.sleep(500);
  results.signedOutAfterReopen = (await myPageHits()) === readsBeforeSecondReopen;
  await resetLog();
  const signedOutWrites = await running.page.evaluate(
    `Promise.all([window.abth.changeCostume(${JSON.stringify({ expected: START, target: { ...START, colorFace: 3 } })}), window.abth.costumeHistory()])`,
  );
  results.signedOutWritesSendNothing =
    same(signedOutWrites, [{ kind: "notSignedIn" }, []]) && same(await requestLog(), []);
  const platesSignedOut = (await platesAsked()).length;
  const myDonsSignedOut = (await myDonsAsked()).length;
  const medalPlatesSignedOut = await hitsOn(MEDAL_PLATE);
  const thumbsSignedOut = (await thumbs()).length;
  await running.click("#sign-in");
  await running.until("サンプルどん");
  tokens.push((await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text()).trim());
  const editorReadsBeforeOpening = await editorHits();
  await running.click("#costume-open");
  await waitFor(
    "costume page",
    async () => (await running.currentPage()) === "costume" || undefined,
  );
  await waitFor(
    "editing step",
    async () =>
      (await running.page.evaluate<string | null>(
        `document.querySelector("#costume-page")?.getAttribute("data-step") ?? null`,
      )) === "editing" || undefined,
  );
  results.writesOpenOnAFlaglessLaunch =
    (await running.textOf("main h1")) === "Costume" &&
    (await editorHits()) === editorReadsBeforeOpening + 1 &&
    (await running.page.evaluate<boolean>(
      `["#costume-part-colorFace", "#costume-save", "#costume-history", "#costume-bar"].every((selector) => document.querySelector(selector) !== null)`,
    ));
  await resetLog();
  const leftAsIs = { ...START, colorFace: 7 };
  const nothingToChange = await running.page.evaluate(
    `window.abth.changeCostume(${JSON.stringify({ expected: leftAsIs, target: leftAsIs })})`,
  );
  results.writeSentWithNoFlag =
    same(nothingToChange, { kind: "nothingToChange" }) &&
    sentAsPlanned(await requestLog(), [], ["GET /mypage_kisekae.php"]);
  await running.goTo("overview");
  await waitForSeen(
    "title plate picture",
    running.page,
    async () =>
      (await running.page.evaluate<boolean>(
        `document.querySelector("#title-plate-image") !== null`,
      )) || undefined,
  );
  const keptThumbnail = await running.page.evaluate<{ ok: boolean }>(
    `window.abth.openCostumeEditor().then(() => window.abth.readPicture({ kind: "costumeItem", slot: 1, id: 4 }))`,
  );
  results.picturesSurviveSignOut =
    keptThumbnail.ok &&
    (await platesSettled()).length === platesSignedOut &&
    (await thumbs()).length === thumbsSignedOut;
  results.medalPlateSurvivesSignOut = (await medalPlateShown()) === medalPlatesSignedOut;
  await panelArtShownOn(running);
  results.scorePanelSurvivesSignOut = (await hitsOn(PANEL_ART)) === panelArtFetches;
  await legendIconsShownOn(running);
  results.legendIconsSurviveSignOut = (await iconsSettled()) === iconFetches;
  await myDonShownOn(running);
  results.myDonFetchedOnceAtSignIn = (await myDonsSettled()) === myDonsSignedOut + 1;
  const plateShown = () =>
    waitForSeen(
      "title plate picture",
      running.page,
      async () =>
        (await running.page.evaluate<boolean>(
          `document.querySelector("#title-plate-image") !== null`,
        )) || undefined,
    );
  const platesAfterSignOutAndIn = async () => {
    await signOut();
    await running.click("#sign-in");
    await running.until("サンプルどん");
    tokens.push((await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text()).trim());
    await plateShown();
    return (await platesSettled()).length;
  };
  const platesBeforeThird = (await platesSettled()).length;
  await fetch(`${HIROBA}${CONTROL.variant}?title=third`);
  await running.click("#read-again");
  await running.until("三つ目のサンプル称号");
  await waitFor(
    "title plate asked again",
    async () => (await platesAsked()).length > platesBeforeThird || undefined,
  );
  await plateShown();
  const platesBeforeSignOut = (await platesSettled()).length;
  results.playerPicturesKeptAtSignOut = (await platesAfterSignOutAndIn()) === platesBeforeSignOut;
  results.historyKeptAcrossSignOutAndIn = same(
    await running.page.evaluate<HistoryEntry[]>("window.abth.costumeHistory()"),
    historyBeforeReopen,
  );
  const historyPickAfterSignIn = async () => {
    await running.goTo("costume");
    const previewHere = () =>
      running.page.evaluate<{ src: string | null; loading: boolean }>(
        `({ src: document.querySelector("#costume-preview-image")?.getAttribute("src") ?? null, loading: document.querySelector("#costume-preview-loading") !== null })`,
      );
    await waitFor("preview and history ready", async () => {
      const { src, loading } = await previewHere();
      const historyReady = await running.page.evaluate<boolean>(
        `document.querySelector("#costume-history")?.disabled === false`,
      );
      return historyReady && src !== null && !loading ? true : undefined;
    });
    const worn = await savedCostume();
    const at = historyBeforeReopen.findIndex(
      ({ set, picture }) => picture !== null && !same(set, worn),
    );
    const picture = historyBeforeReopen[at]?.picture;
    if (picture === undefined || picture === null) {
      return false;
    }

    const hitsBefore = await hitsOn("/imgsrc_mydon.php");
    await fetch(`${HIROBA}${CONTROL.previews}?reset=1`);
    await running.click("#costume-history");
    await waitFor(
      "history entry",
      async () => (await shownOnReopen(`#costume-history-entry-${at}`)) || undefined,
    );
    await running.click(`#costume-history-entry-${at}`);
    await waitFor("history dialog closed", async () =>
      (await shownOnReopen("#costume-history-dialog")) ? undefined : true,
    );
    await waitFor("picked preview", async () =>
      (await previewHere()).src === picture ? true : undefined,
    );
    await Bun.sleep(800);
    const asksNothing =
      !(await shownOnReopen("#costume-preview-loading")) &&
      same(await previewQueries(), []) &&
      (await hitsOn("/imgsrc_mydon.php")) === hitsBefore;
    const draftChanged = await running.page.evaluate<boolean>(
      `document.querySelector("#costume-save").disabled === false`,
    );
    await running.click("#costume-reset");
    return asksNothing && draftChanged;
  };
  results.historyPickShowsThePictureAtOnceAsksNothing = await historyPickAfterSignIn();
  const keptBeforeSignOut = existsSync(KEPT_PROFILE_FILE);
  await signOut();
  results.signOutForgetsTheKeptProfile = keptBeforeSignOut && !existsSync(KEPT_PROFILE_FILE);
  tokens.push(...((await (await fetch(`${HIROBA}${CONTROL.tickets}`)).json()) as string[]));
}

const portraitRequestsKeys = ["myDonSentNoCookie"] as const;

/** Every lane's My Don requests went bare, from Hiroba's top page, once the lanes have stopped. */
async function portraitRequests(ctx: Ctx) {
  const asked = ctx.portraits.flatMap(({ hiroba, asked }) =>
    asked.map((portrait) => ({ hiroba, ...portrait })),
  );
  ctx.results.myDonSentNoCookie =
    asked.length > 3 &&
    asked.every(
      ({ hiroba, cookies, referer, query }) =>
        cookies.length === 0 &&
        referer === `${hiroba}/` &&
        query === "?v=&kind=mydon&fn=mydon_000000000000",
    );
}

export const SESSION_EXPIRY_SECTION: LaneSection = {
  name: "session-expiry",
  phase: "signedIn",
  lane: "costume",
  keys: sessionExpiryKeys,
  run: sessionExpiry,
};

export const OFFLINE_SECTION: LaneSection = {
  name: "offline",
  phase: "signedIn",
  lane: "costume",
  keys: offlineKeys,
  run: offline,
};

export const REOPEN_SECTION: LaneSection = {
  name: "reopen",
  phase: "signedIn",
  lane: "costume",
  keys: reopenKeys,
  run: reopen,
};

export const SIGNED_OUT_REOPEN_SECTION: LaneSection = {
  name: "signed-out-reopen",
  phase: "signedIn",
  lane: "costume",
  keys: signedOutReopenKeys,
  run: signedOutReopen,
};

export const PORTRAIT_REQUESTS_SECTION: AfterSection = {
  name: "portrait-requests",
  phase: "after",
  keys: portraitRequestsKeys,
  run: portraitRequests,
};
