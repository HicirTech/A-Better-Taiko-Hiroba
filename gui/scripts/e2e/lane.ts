/** Runs a lane's sections on one app and stand-in, and the sections after every lane. */

import { rmSync } from "node:fs";
import { join } from "node:path";
import { CONTROL } from "../mock-controls";

import { type App, launch, stop } from "./app";
import {
  CDP_PORT,
  electronBinary,
  HIROBA,
  HIROBA_PORT,
  IDP_PORT,
  MY_PAGE,
  NOON_JST,
  ORIGINS,
  root,
  USER_DATA,
} from "./config";
import {
  type AfterSection,
  type Ctx,
  type Lane,
  type LanePortraits,
  type LaneSection,
  newShared,
  type Section,
} from "./context";
import { connect, holdOwnSize, setSection, waitFor, withoutPictureBytes } from "./harness";
import { SECTIONS } from "./sections";
import { sessionHelpers } from "./session";
import { myDonsAsked } from "./stand-in";

/** A lane's checks and times, with the tokens and medal ids its data folder must not hold. */
export type LaneReport = {
  results: Record<string, unknown>;
  tokens: string[];
  medalIds: string[];
  portraits: LanePortraits[];
  errors: { section: string; message: string }[];
  sectionMs: Record<string, number>;
};

export const newReport = (): LaneReport => ({
  results: {},
  tokens: [],
  medalIds: [],
  portraits: [],
  errors: [],
  sectionMs: {},
});

/** Joins lanes' reports; no check belongs to two sections, so none is overwritten. */
export function mergeReports(reports: readonly LaneReport[]): LaneReport {
  return {
    results: Object.fromEntries(reports.flatMap((report) => Object.entries(report.results))),
    tokens: reports.flatMap((report) => report.tokens),
    medalIds: reports.flatMap((report) => report.medalIds),
    portraits: reports.flatMap((report) => report.portraits),
    errors: reports.flatMap((report) => report.errors),
    sectionMs: Object.fromEntries(reports.flatMap((report) => Object.entries(report.sectionMs))),
  };
}

/** Opens the line a lane's process prints its report on, so other output cannot hide it. */
export const REPORT_MARK = "abth-e2e-lane-report ";

/** A report in which every check of `sections` fails, for the one error that stopped them. */
export function failedReport(
  sections: readonly LaneSection[],
  error: LaneReport["errors"][number],
): LaneReport {
  const report = newReport();
  report.errors.push(error);
  for (const key of sections.flatMap((section) => section.keys)) {
    report.results[key] = false;
  }
  return report;
}

const reportOn = (line: string | undefined) => {
  try {
    return line === undefined
      ? undefined
      : (JSON.parse(line.slice(REPORT_MARK.length)) as LaneReport);
  } catch {
    return undefined;
  }
};

/** The report a lane's process printed; with none printed, each of its sections' checks fails. */
export function printedReport(
  printed: string,
  lane: { name: Lane; sections: readonly LaneSection[]; exitCode: number },
): LaneReport {
  const marked = printed.split(/\r?\n/).findLast((line) => line.startsWith(REPORT_MARK));
  return (
    reportOn(marked) ??
    failedReport(lane.sections, {
      section: `${lane.name} lane`,
      message: `Its process ended with code ${lane.exitCode} and printed no report`,
    })
  );
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** The app's windows as they stand, a sign-in's among them: each one's address and first words. */
async function windowsOpen(): Promise<string> {
  try {
    const open = (await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json()) as {
      url: string;
      webSocketDebuggerUrl: string;
    }[];
    const shown = await Promise.all(
      open.map(async ({ url, webSocketDebuggerUrl }) => {
        const window = await connect(webSocketDebuggerUrl);
        const words = await window.evaluate<string>("document.body?.innerText ?? ''");
        return `${url} "${words.replace(/\s+/g, " ").slice(0, 160)}"`;
      }),
    );
    return shown.join(", ");
  } catch {
    return "none that answers";
  }
}

/** What a section is given; the app it reaches is whatever `held.app` holds when it asks. */
function contextOf(report: LaneReport, held: { app?: App }): Ctx {
  return {
    results: report.results,
    tokens: report.tokens,
    medalIds: report.medalIds,
    portraits: report.portraits,
    state: newShared(),
    get app() {
      if (held.app === undefined) {
        throw new Error("The app is not running");
      }
      return held.app;
    },
    set app(next) {
      held.app = next;
    },
  };
}

/** Runs one section into `report`; a throw records its error and leaves its keys false. */
async function runSection(
  section: Section,
  report: LaneReport,
  ctx: Ctx,
  { prepare, recover }: { prepare: () => Promise<void>; recover: () => Promise<void> },
) {
  setSection(section.name);
  const started = performance.now();
  const { results } = report;
  const before = new Set(Object.keys(results));
  try {
    await prepare();
    await section.run(ctx);
    const unset = section.keys.filter((key) => !(key in results));
    const unlisted = Object.keys(results).filter(
      (key) => !before.has(key) && !section.keys.includes(key),
    );
    if (unset.length > 0 || unlisted.length > 0) {
      throw new Error(
        `The key list is out of date. Not set: [${unset}]. Not listed: [${unlisted}]`,
      );
    }
  } catch (error) {
    const message = `${messageOf(error)}; windows: ${await windowsOpen()}`;
    report.errors.push({ section: section.name, message });
    for (const key of section.keys) {
      results[key] ??= false;
    }
    await recover();
  }
  report.sectionMs[section.name] = Math.round(performance.now() - started);
}

const RECOVERY = [
  `${CONTROL.holdPrecheck}?on=0`,
  `${CONTROL.titleHoldPrecheck}?on=0`,
  `${CONTROL.profileHoldSave}?on=0`,
  `${CONTROL.holdRead}?on=0`,
  `${CONTROL.state}?reset=1`,
  `${CONTROL.profile}?reset=1`,
  `${CONTROL.items}?many=0`,
];

/** Whether a process listens on `port` already, as the apps of a run stopped midway do. */
function taken(port: number): boolean {
  try {
    Bun.listen({ hostname: "127.0.0.1", port, socket: { data: () => undefined } }).stop(true);
    return false;
  } catch {
    return true;
  }
}

/** Runs `sections` in order; `setupChecks` adds the checks of the app, stand-in and harness. */
export async function runLane(
  sections: readonly LaneSection[],
  { setupChecks }: { setupChecks: boolean },
): Promise<LaneReport> {
  const busy = [HIROBA_PORT, IDP_PORT, CDP_PORT].filter(taken);
  if (busy.length > 0) {
    return failedReport(sections, {
      section: "lane start",
      message: `Port ${busy.join(", ")} is taken: an earlier run stopped midway may still hold it`,
    });
  }
  const report = newReport();
  const { results, tokens } = report;

  if (setupChecks) {
    const halfSet = Bun.spawn([await electronBinary(), root], {
      env: { ...process.env, ABTH_DEV_HIROBA_ORIGIN: HIROBA, ABTH_DEV_USER_DATA: USER_DATA },
      stdout: "ignore",
      stderr: "ignore",
    });
    results.halfOverrideRefused = (await Promise.race([halfSet.exited, Bun.sleep(15_000)])) === 1;
    halfSet.kill();
    rmSync(USER_DATA, { recursive: true, force: true });
  }

  const mock = Bun.spawn(["bun", join(root, "scripts", "mock-hiroba.ts")], {
    env: { ...process.env, ...ORIGINS.mockEnvironment },
    stdout: "ignore",
  });
  // Every lane starting at once slows the stand-in's start; wait for its answer.
  await waitFor(
    "the stand-in",
    async () => (await fetch(`${HIROBA}${CONTROL.hitsReset}`)).ok || undefined,
  );
  if (setupChecks) {
    results.uaGateActive = (await (await fetch(`${HIROBA}${MY_PAGE}`)).text()).includes(
      "recommended browsers",
    );
    await fetch(`${HIROBA}${CONTROL.hitsReset}`);
    results.pictureBytesAloneLeftOut =
      withoutPictureBytes(
        `<img src="data:image/png;base64,AAimgsrc000000000000AA==#imgsrc_kisekae.php?cos=4&amp;_token_v2=x">`,
      ) === `<img src="data:image/png;base64,#imgsrc_kisekae.php?cos=4&amp;_token_v2=x">`;
  }

  const held: { app?: App } = {};
  let signedIn = false;
  const ctx = contextOf(report, held);

  async function launchMain() {
    held.app = await launch({ now: NOON_JST });
    const { until } = held.app;
    await until("Sign in to Hiroba");
  }

  /** The pictures fail from the first sign-in until the pictures section restores them. */
  const pictures = SECTIONS.findIndex((one) => one.name === "pictures");
  const picturesFail = sections.some(
    (section) => section.phase === "signedIn" && SECTIONS.indexOf(section) <= pictures,
  );

  async function signIn() {
    const { click, until } = ctx.app;
    if (picturesFail) {
      await fetch(`${HIROBA}${CONTROL.mydon}?answer=gif`);
      await fetch(`${HIROBA}${CONTROL.panel}?answer=404`);
      await fetch(`${HIROBA}${CONTROL.icons}?answer=404`);
    }
    // Earlier sections sign in on their own apps; this count is the main run's.
    await fetch(`${HIROBA}${CONTROL.hitsReset}`);
    await click("#sign-in");
    await until("サンプルどん");
    tokens.push(await (await fetch(`${HIROBA}${CONTROL.lastToken}`)).text());
  }

  /** Set once the app cannot be started or signed in, so the sections that need it say so at once. */
  let blocked: string | undefined;

  async function prepare(phase: LaneSection["phase"]) {
    if (phase === "none") {
      return;
    }
    if (blocked !== undefined) {
      throw new Error(`Skipped: ${blocked}`);
    }
    if (held.app === undefined) {
      try {
        await launchMain();
      } catch (error) {
        blocked = `the app did not start (${messageOf(error)})`;
        throw error;
      }
    }
    if (phase === "signedIn" && !signedIn) {
      try {
        await signIn();
      } catch (error) {
        blocked = `the app did not sign in (${messageOf(error)})`;
        throw error;
      }
      signedIn = true;
    }
  }

  /** After a throw the window may be left resized or touch-emulated, and the stand-in holding a reply. */
  async function recover() {
    const quickly = (work: Promise<unknown>) =>
      Promise.race([work, Bun.sleep(3_000)]).catch(() => undefined);
    if (held.app !== undefined) {
      const { page } = held.app;
      await quickly(holdOwnSize(page));
      await quickly(page.send("Emulation.setTouchEmulationEnabled", { enabled: false }));
      await quickly(page.send("Emulation.setEmulatedMedia", { features: [] }));
    }
    for (const path of RECOVERY) {
      await quickly(fetch(`${HIROBA}${path}`));
    }
  }

  /** Ends signed out, as a full run does, so a session left on disk is a leak the checks find. */
  async function signOutAtEnd() {
    const { signOut } = sessionHelpers(ctx);
    const app = held.app;
    if (
      app !== undefined &&
      blocked === undefined &&
      (await app.page.evaluate<boolean>("window.abth.isSignedIn()"))
    ) {
      await signOut();
    }
  }

  try {
    for (const section of sections) {
      await runSection(section, report, ctx, { prepare: () => prepare(section.phase), recover });
    }
    try {
      await signOutAtEnd();
    } catch (error) {
      report.errors.push({ section: "sign-out at the lane's end", message: messageOf(error) });
    }
    tokens.push(...((await (await fetch(`${HIROBA}${CONTROL.tickets}`)).json()) as string[]));
    report.portraits.push({ hiroba: HIROBA, asked: await myDonsAsked() });
  } finally {
    if (held.app !== undefined) {
      await stop(held.app);
    }
    mock.kill();
  }
  return report;
}

/** Runs the sections that read what every lane left on disk, once the lanes have stopped. */
export async function runAfter(sections: readonly AfterSection[], report: LaneReport) {
  const ctx = contextOf(report, {});
  const idle = () => Promise.resolve();
  for (const section of sections) {
    await runSection(section, report, ctx, { prepare: idle, recover: idle });
  }
}
