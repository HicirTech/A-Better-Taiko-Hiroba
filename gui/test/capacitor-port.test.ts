import { beforeEach, describe, expect, test } from "bun:test";

import { createCostumeEditor } from "../scripts/mock-costume";
import { danLabelPng } from "../scripts/mock-dan-label";
import { mockPlay, recentPlaysPage } from "../scripts/mock-history";
import {
  blankPlatePng,
  myDonPng,
  TITLE_PLATE,
  thumbnailPng,
  titlePlatePng,
} from "../scripts/mock-pictures";
import { pngDataUrl } from "../src/shared/png-answer";
import { native, nativeBase64 } from "./capacitor-fakes";
import {
  CLOSE_LABEL,
  HIROBA,
  MY_PAGE,
  memoryFlag,
  myPageAnswer,
  signOutAndIn,
  until,
} from "./capacitor-port-fixtures";
import { createFakeIndexedDb } from "./indexeddb-fake";
import { memoryStorage } from "./storage-fakes";

const { createCapacitorPort } = await import("../src/platform/capacitor");

async function startSignIn(signedInFlag = memoryFlag()) {
  const port = await createCapacitorPort({ closeLabel: () => CLOSE_LABEL, signedInFlag });
  const outcome = port.signIn();
  await until(() => native.openedWith.length === 1);
  return { port, outcome };
}

describe("createCapacitorPort", () => {
  beforeEach(() => native.reset());

  test("opens signed in after an earlier sign-in, and wipes nothing as it starts", async () => {
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    expect(await port.isSignedIn()).toBe(true);
    expect(native.cookieCalls).toEqual([]);
  });

  test("a read hands the window the view alone: no taiko number and no picture's source", async () => {
    native.httpAnswer = myPageAnswer;
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    const read = await port.readProfile();
    expect(read.ok && read.value.nickname).toBe("サンプルどん");
    expect(read.ok && Object.keys(read.value)).not.toContain("taikoNo");
    expect(read.ok && Object.keys(read.value)).not.toContain("pictures");
    const shown = JSON.stringify(read);
    expect(shown).not.toContain("000000000000");
    expect(shown).not.toContain("titleplate");
    expect(native.httpRequests.map(({ url }) => url)).toEqual([`${HIROBA}/mypage_top.php`]);
  });

  test("opens signed out when no sign-in was remembered", async () => {
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(),
    });
    expect(await port.isSignedIn()).toBe(false);
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "notSignedIn" } });
  });

  test("a landed sign-in whose browser stays open still counts when the user closes it", async () => {
    native.closeIgnored = true;
    const flag = memoryFlag();
    const { outcome } = await startSignIn(flag);
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/index.php` });
    expect(native.closeCalls).toBe(1);
    native.emit("browserClosed");
    expect(await outcome).toEqual({ kind: "signedIn" });
    expect(flag.get()).toBe(true);
  });

  test("opens Hiroba's sign-in in a shared view that closes on the back key", async () => {
    await startSignIn();
    const opened = native.openedWith[0];
    expect(opened?.url).toBe(`${HIROBA}/login.php`);
    expect(opened?.options).toMatchObject({
      closeButtonText: CLOSE_LABEL,
      showNavigationButtons: false,
      android: { isIsolated: false, hardwareBack: false },
    });
  });

  test("closes the browser on landing, then counts as signed in and drops the ID host's cookies", async () => {
    const { outcome } = await startSignIn();
    native.emit("browserPageNavigationCompleted", { url: "https://account.bandainamcoid.com/x" });
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/login_select.php` });
    expect(native.closeCalls).toBe(0);
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/index.php` });
    expect(await outcome).toEqual({ kind: "signedIn" });
    expect(native.closeCalls).toBe(1);
    // The last call writes the store to disk, so the session outlives an app swiped away.
    expect(native.cookieCalls).toEqual([
      "clearAllCookies",
      "clearCookies https://account.bandainamcoid.com/",
      "deleteCookie abth-save",
    ]);
  });

  test("a browser closed before landing is a cancel, and wipes what the attempt left", async () => {
    const { port, outcome } = await startSignIn();
    native.emit("browserPageNavigationCompleted", { url: "https://account.bandainamcoid.com/x" });
    native.emit("browserClosed");
    expect(await outcome).toEqual({ kind: "cancelled" });
    expect(native.cookieCalls.at(-1)).toBe("clearAllCookies");
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "notSignedIn" } });
    expect(native.httpRequests).toHaveLength(0);
  });

  test("a service that refuses embedded browsers ends the attempt and opens the system's browser", async () => {
    const { port, outcome } = await startSignIn();
    native.emit("browserPageNavigationCompleted", {
      url: "https://accounts.google.com/o/oauth2/v2/auth?state=secret",
    });
    expect(await outcome).toEqual({ kind: "refuser", host: "accounts.google.com" });
    expect(native.closeCalls).toBe(1);
    expect(native.externalUrls).toEqual([`${HIROBA}/login.php`]);
    expect(native.cookieCalls.at(-1)).toBe("clearAllCookies");
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "notSignedIn" } });
  });

  test("a browser that cannot open ends the attempt instead of hanging", async () => {
    native.openFails = true;
    const port = await createCapacitorPort({ closeLabel: () => CLOSE_LABEL });
    expect(await port.signIn()).toEqual({ kind: "unavailable" });
    expect(native.listeners.size).toBe(0);
  });

  test("a read that finds the session gone wipes the cookie store and forgets the sign-in", async () => {
    const flag = memoryFlag();
    const { port, outcome } = await startSignIn(flag);
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/index.php` });
    await outcome;
    native.cookieCalls.length = 0;
    native.httpAnswer = async () => ({
      status: 200,
      url: `${HIROBA}/login.php`,
      headers: {},
      data: nativeBase64("<form id=login_form></form>"),
    });
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "loggedOut" } });
    expect(native.httpRequests).toHaveLength(1);
    expect(native.cookieCalls).toEqual(["clearAllCookies"]);
    expect(flag.get()).toBe(false);
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "notSignedIn" } });
  });

  test("tells what its pipelines run and ran: a read of my page that ended, in Hiroba's", async () => {
    native.httpAnswer = myPageAnswer;
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.readProfile();

    const view = await port.readPipelines(12);
    expect(view.io).toEqual({
      running: [],
      waiting: [],
      ended: [
        expect.objectContaining({
          operation: "readProfile",
          kind: "read",
          requests: 1,
          outcome: "succeeded",
        }),
      ],
    });
    expect(view.pictures).toEqual({ running: [], waiting: [], ended: [] });
    expect(view.external).toEqual({ running: [], waiting: [], ended: [] });
  });

  test("sign-out wipes the cookie store and forgets the sign-in", async () => {
    const flag = memoryFlag();
    const { port, outcome } = await startSignIn(flag);
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/index.php` });
    await outcome;
    native.cookieCalls.length = 0;
    expect(flag.get()).toBe(true);
    await port.signOut();
    expect(native.cookieCalls).toEqual(["clearAllCookies"]);
    expect(flag.get()).toBe(false);
    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "notSignedIn" } });
  });

  test("walks recent plays for the scores in a pipeline of their own, kept through a sign-out", async () => {
    const plays = Array.from({ length: 7 }, (_, index) => mockPlay(7 - index));
    native.httpAnswer = async () => {
      const url = native.httpRequests.at(-1)?.url ?? "";
      if (!url.includes("history_recent_score.php")) {
        return myPageAnswer();
      }
      const start = (Number(new URL(url).searchParams.get("page") ?? "1") - 1) * 5;
      const page = recentPlaysPage(plays.slice(start, start + 5));
      return { status: 200, url, headers: {}, data: nativeBase64(page) };
    };
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.readProfile();

    await port.readScores();
    const first = await port.readPipelines(12);
    await signOutAndIn(port);
    await port.readProfile();
    await port.readScores();
    const second = await port.readPipelines(12);

    const pages = (view: typeof first) => view.history.ended.map((group) => group.subject).sort();
    expect(pages(first)).toEqual(["1", "2", "3", "4"]);
    // The second walk stops on its first page, at the plays the first walk kept.
    expect(pages(second)).toEqual(["1", "1", "2", "3", "4"]);
  });
});

describe("createCapacitorPort's kept read of my page", () => {
  beforeEach(() => native.reset());

  const KEY = "abth.keptProfile";
  const loggedOutAnswer = async () => ({
    status: 200,
    url: `${HIROBA}/login.php`,
    headers: {},
    data: nativeBase64("<form id=login_form></form>"),
  });
  async function signedInWith(storage = memoryStorage()) {
    native.httpAnswer = myPageAnswer;
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
      storage,
    });
    return { port, storage };
  }
  async function readThenKept() {
    const signedIn = await signedInWith();
    await signedIn.port.readProfile();
    return signedIn;
  }

  test("keeps a good read in the page's storage, under the taiko number, until a sign-out", async () => {
    const { port, storage } = await readThenKept();

    expect(JSON.parse(storage.getItem(KEY) ?? "null")).toMatchObject({
      v: 1,
      taikoNo: "000000000000",
      view: { nickname: "サンプルどん", title: "サンプルの称号" },
    });
    await port.signOut();
    expect(storage.getItem(KEY)).toBeNull();
  });

  test("deletes it when a read finds the session gone", async () => {
    const { port, storage } = await readThenKept();
    native.httpAnswer = loggedOutAnswer;

    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "loggedOut" } });
    expect(storage.getItem(KEY)).toBeNull();
  });

  test("deletes it as a sign-in starts", async () => {
    const { port, storage } = await readThenKept();
    const outcome = port.signIn();
    await until(() => native.openedWith.length === 1);

    expect(storage.getItem(KEY)).toBeNull();
    native.emit("browserClosed");
    expect(await outcome).toEqual({ kind: "cancelled" });
  });

  test("keeps what it kept when a read fails but the session holds", async () => {
    const { port, storage } = await readThenKept();
    const kept = storage.getItem(KEY);
    native.httpAnswer = () => Promise.reject({ code: "UnknownHostException" });

    expect(await port.readProfile()).toEqual({ ok: false, error: { kind: "unreachable" } });
    expect(storage.getItem(KEY)).toBe(kept);
  });

  test("answers nothing kept while signed out, whatever the storage still holds", async () => {
    const { storage } = await readThenKept();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(false),
      storage,
    });

    expect(storage.getItem(KEY)).not.toBeNull();
    expect(await port.keptProfile()).toBeNull();
  });

  test("keeps nothing of a read that ends after a sign-out", async () => {
    const { port, storage } = await signedInWith();
    let release: () => void = () => undefined;
    native.cookieSaveHeld = new Promise((resolve) => {
      release = resolve;
    });
    const reading = port.readProfile();
    await until(() => native.cookieCalls.includes("deleteCookie abth-save"));
    await port.signOut();
    release();

    await reading;
    expect(storage.getItem(KEY)).toBeNull();
  });
});

describe("createCapacitorPort's costume preview", () => {
  beforeEach(() => native.reset());

  const SET = {
    colorBody: 12,
    colorLimb: 13,
    colorFace: 5,
    costume1: 0,
    costume2: 21,
    costume3: 68,
    costume4: 37,
    costume5: 140,
  };
  const PREVIEW_URL = `${HIROBA}/imgsrc_mydon.php?face=5&body=12&limb=13&cos1=0&cos2=21&cos3=68&cos4=37&cos5=140`;

  test("asks nothing while signed out", async () => {
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(),
    });
    expect(await port.previewCostume(SET)).toEqual({
      ok: false,
      error: { code: "preview=notSignedIn" },
    });
    expect(native.httpRequests).toEqual([]);
  });

  test("signed in, one GET through the WebView's cookie store, answered as a data: URL", async () => {
    const picture = new Uint8Array(2048);
    picture.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    native.httpAnswer = async () => ({
      status: 200,
      url: PREVIEW_URL,
      headers: { "Content-Type": "image/png" },
      data: nativeBase64(picture),
    });
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    const preview = await port.previewCostume(SET);
    expect(preview.ok && preview.value.startsWith("data:image/png;base64,iVBORw0KGgo")).toBe(true);
    expect(native.httpRequests.map(({ url, method }) => ({ url, method }))).toEqual([
      { url: PREVIEW_URL, method: "GET" },
    ]);
    expect(native.httpRequests[0]?.headers).not.toHaveProperty("Cookie");
    // It saves the cookie store as the other calls to Hiroba do, and wipes nothing.
    expect(native.cookieCalls).toEqual(["deleteCookie abth-save"]);
  });

  test("asks Hiroba for reads side by side: a preview goes out beside the reads on their way", async () => {
    const answers: (() => void)[] = [];
    native.httpAnswer = () =>
      new Promise((resolve) => {
        answers.push(() =>
          resolve({ status: 200, url: PREVIEW_URL, headers: {}, data: nativeBase64("") }),
        );
      });
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    const reading = port.readProfile();
    const opening = port.openCostumeEditor();
    const previewing = port.previewCostume(SET);
    await until(() => native.httpRequests.length === 3);
    expect(native.httpRequests.map(({ url }) => new URL(url).pathname).sort()).toEqual([
      "/imgsrc_mydon.php",
      "/mypage_kisekae.php",
      "/mypage_top.php",
    ]);
    for (const answered of answers.splice(0)) {
      answered();
    }
    await Promise.all([reading, opening, previewing]);
  });

  test("a no-session GIF is a failure with codes, and forgets nothing", async () => {
    const flag = memoryFlag(true);
    native.httpAnswer = async () => ({
      status: 200,
      url: PREVIEW_URL,
      headers: { "Content-Type": "image/gif" },
      data: nativeBase64(new Uint8Array(43)),
    });
    const port = await createCapacitorPort({ closeLabel: () => CLOSE_LABEL, signedInFlag: flag });
    expect(await port.previewCostume(SET)).toEqual({
      ok: false,
      error: { code: "preview=notPng status=200 type=image/gif bytes=43" },
    });
    expect(native.cookieCalls).toEqual(["deleteCookie abth-save"]);
    expect(flag.get()).toBe(true);
  });
});

describe("createCapacitorPort's pictures", () => {
  beforeEach(() => native.reset());

  const THUMB = { kind: "costumeItem", slot: 1, id: 36 } as const;
  const PLATE = { kind: "titlePlate" } as const;
  const MY_DON = { kind: "myDon" } as const;

  function answerAsHiroba() {
    const editor = createCostumeEditor();
    native.httpAnswer = async () => {
      const asked = native.httpRequests.at(-1)?.url ?? "";
      const { pathname, searchParams } = new URL(asked);
      if (pathname === "/mypage_kisekae.php") {
        return {
          status: 200,
          url: asked,
          headers: { "Content-Type": "text/html; charset=utf-8" },
          data: nativeBase64(`<html><body>${editor.page({ cardChosen: true })}</body></html>`),
        };
      }
      if (pathname === "/mypage_top.php") {
        return myPageAnswer();
      }
      if (pathname === "/imgsrc_titleplate.php") {
        // Without the number, Hiroba draws the plate blank for a session not up yet.
        const own = searchParams.get("taiko_no") === "000000000000";
        return {
          status: 200,
          url: asked,
          headers: { "Content-Type": "image/png" },
          data: nativeBase64(own ? titlePlatePng("サンプルの称号") : blankPlatePng()),
        };
      }
      return {
        status: 200,
        url: asked,
        headers: { "Content-Type": "image/png" },
        data: nativeBase64(
          thumbnailPng(Number(searchParams.get("type")), Number(searchParams.get("cos"))),
        ),
      };
    };
  }

  test("asks nothing while signed out", async () => {
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(),
    });
    expect(await port.readPicture(THUMB)).toEqual({
      ok: false,
      error: { code: "costumeItem=notSignedIn" },
    });
    expect(native.httpRequests).toEqual([]);
  });

  test("tells of a picture it fetched in a section of its own, by what it shows", async () => {
    answerAsHiroba();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.openCostumeEditor();
    await port.readPicture(THUMB);
    await port.readPicture(THUMB);

    const view = await port.readPipelines(12);
    expect(view.pictures.ended).toEqual([
      expect.objectContaining({
        operation: "picture",
        subject: "costumeItem",
        requests: 1,
        outcome: "succeeded",
      }),
    ]);
    expect(view.io.ended.map(({ operation }) => operation)).toEqual(["openCostumeEditor"]);
  });

  test("a picture's fetch goes out beside a read already on its way", async () => {
    answerAsHiroba();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.openCostumeEditor();
    const answer = native.httpAnswer;
    let release: () => void = () => undefined;
    native.httpAnswer = () => {
      // Answered for the request just made, then held back if it is the editor's.
      const answered = answer();
      const asked = new URL(native.httpRequests.at(-1)?.url ?? "");
      return asked.pathname === "/mypage_kisekae.php"
        ? new Promise((resolve) => {
            release = () => resolve(answered);
          })
        : answered;
    };
    const reading = port.openCostumeEditor();
    expect((await port.readPicture(THUMB)).ok).toBe(true);
    release();
    expect((await reading).ok).toBe(true);
    expect(native.httpRequests.map(({ url }) => new URL(url).pathname)).toEqual([
      "/mypage_kisekae.php",
      "/mypage_kisekae.php",
      "/imgsrc_kisekae.php",
    ]);
  });

  test("asks for the title plate only once my page is read, by the player's number, and once", async () => {
    answerAsHiroba();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    expect(await port.readPicture(PLATE)).toEqual({
      ok: false,
      error: { code: "titlePlate=notRead" },
    });
    expect(native.httpRequests).toEqual([]);
    expect((await port.readProfile()).ok).toBe(true);
    const plate = await port.readPicture(PLATE);
    expect(plate.ok && [plate.value.width, plate.value.height]).toEqual([
      TITLE_PLATE.width,
      TITLE_PLATE.height,
    ]);
    expect(await port.readPicture(PLATE)).toEqual(plate);
    expect(native.httpRequests.map(({ url }) => url)).toEqual([
      `${HIROBA}/mypage_top.php`,
      `${HIROBA}/imgsrc_titleplate.php?taiko_no=000000000000`,
    ]);
    expect(native.httpRequests[1]?.headers).toMatchObject({
      Referer: `${HIROBA}/mypage_top.php`,
    });
  });

  test("forgets whose page it read when the session goes, and keeps the plate", async () => {
    answerAsHiroba();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.readProfile();
    const plate = await port.readPicture(PLATE);
    await signOutAndIn(port);
    expect(await port.readPicture(PLATE)).toEqual({
      ok: false,
      error: { code: "titlePlate=notRead" },
    });
    await port.readProfile();
    expect(await port.readPicture(PLATE)).toEqual(plate);
    expect(native.httpRequests.map(({ url }) => new URL(url).pathname)).toEqual([
      "/mypage_top.php",
      "/imgsrc_titleplate.php",
      "/mypage_top.php",
    ]);
  });

  test("opened again, draws the player's own plate before my page has answered, and keeps it", async () => {
    answerAsHiroba();
    const storage = memoryStorage();
    const indexedDb = createFakeIndexedDb();
    const launch = () =>
      createCapacitorPort({
        closeLabel: () => CLOSE_LABEL,
        signedInFlag: memoryFlag(true),
        indexedDb: indexedDb.factory,
        storage,
      });
    await (await launch()).readProfile();

    const reopened = await launch();
    await reopened.keptProfile();
    const plate = await reopened.readPicture(PLATE);
    await reopened.readProfile();
    const again = await launch();
    await again.keptProfile();

    expect(plate.ok && plate.value.src).toBe(pngDataUrl(titlePlatePng("サンプルの称号")));
    expect(await again.readPicture(PLATE)).toEqual(plate);
  });

  test("keeps the dan last read when its label does not arrive, on the next launch too", async () => {
    const withDan = MY_PAGE.replace(
      '<div style="height:24px;">サンプルどん</div>',
      `<div><div>サンプルどん</div>
        <div><img src="imgsrc_danlabel.php?taiko_no=000000000000"></div></div>`,
    );
    let labelArrives = true;
    native.httpAnswer = async () => {
      const asked = native.httpRequests.at(-1)?.url ?? "";
      const isLabel = new URL(asked).pathname === "/imgsrc_danlabel.php";
      if (isLabel && !labelArrives) {
        throw Object.assign(new Error("timeout"), { code: "SocketTimeoutException" });
      }
      return {
        status: 200,
        url: asked,
        headers: { "Content-Type": isLabel ? "image/png" : "text/html; charset=UTF-8" },
        data: nativeBase64(isLabel ? danLabelPng(14) : withDan),
      };
    };
    const storage = memoryStorage();
    const launch = () =>
      createCapacitorPort({
        closeLabel: () => CLOSE_LABEL,
        signedInFlag: memoryFlag(true),
        storage,
      });
    const port = await launch();
    const inFull = await port.readProfile();
    labelArrives = false;
    const withoutLabel = await port.readProfile();
    const kept = await (await launch()).keptProfile();

    const dan = { board: 14, picture: { src: pngDataUrl(danLabelPng(14)), width: 96, height: 40 } };
    expect(inFull).toMatchObject({ ok: true, value: { dan } });
    expect(withoutLabel).toMatchObject({ ok: true, value: { dan } });
    expect(kept).toMatchObject({ dan });
  });

  const PORTRAIT = "https://img.taiko-p.jp/imgsrc.php?v=&kind=mydon&fn=mydon_000000000000";

  function myDonOnMyPage() {
    const withPortrait = MY_PAGE.replace(
      "<p>太鼓番：000000000000</p></div></div>",
      `<p>太鼓番：000000000000</p></div>
    <div class="mydon_image"><img class="customd_mydon" src="${PORTRAIT}"></div></div>`,
    );
    let wearing = [12, 12, 5, 0, 0, 68, 0, 0];
    native.httpAnswer = async () => {
      const asked = native.httpRequests.at(-1)?.url ?? "";
      const drawn = asked === PORTRAIT;
      return {
        status: 200,
        url: asked,
        headers: { "Content-Type": drawn ? "image/png" : "text/html; charset=UTF-8" },
        data: nativeBase64(drawn ? myDonPng(wearing) : withPortrait),
      };
    };
    const indexedDb = createFakeIndexedDb();
    return {
      wear: (next: number[]) => {
        wearing = next;
      },
      launch: () =>
        createCapacitorPort({
          closeLabel: () => CLOSE_LABEL,
          signedInFlag: memoryFlag(true),
          indexedDb: indexedDb.factory,
        }),
    };
  }

  test("asks for the My Don off Hiroba, and anew after each read of my page, a launch's first too", async () => {
    const { wear, launch } = myDonOnMyPage();
    const first = await launch();
    const read = await first.readProfile();
    const before = await first.readPicture(MY_DON);
    expect(before.ok && [before.value.width, before.value.height]).toEqual([290, 290]);
    expect(await first.readPicture(MY_DON)).toEqual(before);
    // The address names the taiko number: the platform's alone.
    expect(JSON.stringify(read)).not.toMatch(/mydon|taiko-p/);
    wear([12, 12, 3, 0, 0, 68, 0, 0]);
    await first.readProfile();
    const after = await first.readPicture(MY_DON);
    expect(after).not.toEqual(before);
    expect(await first.readPicture(MY_DON)).toEqual(after);

    // Changed at the arcade before the app opens again.
    wear([12, 12, 7, 0, 0, 68, 0, 0]);
    const relaunched = await launch();
    await relaunched.readProfile();
    const atLaunch = await relaunched.readPicture(MY_DON);
    expect(atLaunch.ok && [atLaunch.value.width, atLaunch.value.height]).toEqual([290, 290]);
    expect(atLaunch).not.toEqual(after);
    expect(native.httpRequests.map(({ url }) => url)).toEqual([
      `${HIROBA}/mypage_top.php`,
      PORTRAIT,
      `${HIROBA}/mypage_top.php`,
      PORTRAIT,
      `${HIROBA}/mypage_top.php`,
      PORTRAIT,
    ]);
    expect(native.httpRequests[1]?.headers).toMatchObject({ Referer: `${HIROBA}/` });
    expect(native.httpRequests[1]?.headers).not.toHaveProperty("Cookie");
  });

  test("forgets what the editor offered when the session goes", async () => {
    answerAsHiroba();
    const port = await createCapacitorPort({
      closeLabel: () => CLOSE_LABEL,
      signedInFlag: memoryFlag(true),
    });
    await port.openCostumeEditor();
    await port.signOut();
    const outcome = port.signIn();
    await until(() => native.openedWith.length === 1);
    native.emit("browserPageNavigationCompleted", { url: `${HIROBA}/index.php` });
    expect(await outcome).toEqual({ kind: "signedIn" });
    expect(await port.readPicture(THUMB)).toEqual({
      ok: false,
      error: { code: "costumeItem=notOffered" },
    });
    expect(native.httpRequests.map(({ url }) => new URL(url).pathname)).toEqual([
      "/mypage_kisekae.php",
    ]);
  });
});
