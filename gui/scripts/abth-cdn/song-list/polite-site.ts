import { USER_AGENT } from "../fumen-db";

const REQUEST_TIMEOUT_MS = 60_000;
const ROBOT_CHECK = /challenge-platform|cf[-_]chl|Just a moment|Attention Required/;

/** An answer that ends a site's reading for the run. */
export class SiteStoppedError extends Error {}

export interface SiteAnswer {
  readonly status: number;
  readonly text: string;
  /** The answer as it came; none from a browser window, which gives text alone. */
  readonly bytes?: Uint8Array;
}

export interface PoliteSiteParts {
  /** One request, with no redirect followed. */
  fetch(url: string): Promise<SiteAnswer>;
  pause(ms: number): Promise<void>;
}

interface RobotRule {
  readonly allows: boolean;
  readonly path: string;
}

interface Robots {
  readonly rules: readonly RobotRule[];
  readonly delayMs: number;
}

/** The rules `robots.txt` sets for every agent, as none names this project's. */
export function robotsOf(text: string): Robots {
  const rules: RobotRule[] = [];
  let delayMs = 0;
  let forEveryone = false;
  let afterAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const [field = "", ...rest] = raw.replace(/#.*/, "").split(":");
    const key = field.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      forEveryone = (afterAgent && forEveryone) || value === "*";
      afterAgent = true;
      continue;
    }
    afterAgent = false;
    if (!forEveryone || value === "") {
      continue;
    }
    if (key === "allow" || key === "disallow") {
      rules.push({ allows: key === "allow", path: value });
    } else if (key === "crawl-delay") {
      delayMs = Math.max(delayMs, Number(value) * 1000 || 0);
    }
  }
  return { rules, delayMs };
}

function matches(rule: RobotRule, path: string): boolean {
  const ends = rule.path.endsWith("$");
  const body = (ends ? rule.path.slice(0, -1) : rule.path)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replaceAll("*", ".*");
  return new RegExp(`^${body}${ends ? "$" : ""}`).test(path);
}

/** Whether the longest rule that names an address allows it; one no rule names is allowed. */
export function isAllowed(robots: Robots, url: string): boolean {
  const { pathname, search } = new URL(url);
  const named = robots.rules.filter((rule) => matches(rule, `${pathname}${search}`));
  const longest = Math.max(...named.map(({ path }) => path.length));
  return named.length === 0 || named.some(({ allows, path }) => allows && path.length === longest);
}

/** One site's pages, read one at a time `gapMs` apart, its `robots.txt` first. */
export function createPoliteSite(origin: string, gapMs: number, parts: PoliteSiteParts) {
  let robots: Robots | null = null;

  const answered = async (url: string): Promise<SiteAnswer> => {
    const answer = await parts.fetch(url);
    if (ROBOT_CHECK.test(answer.text)) {
      throw new SiteStoppedError(`${url} answered ${answer.status} with a robot check`);
    }
    return answer;
  };

  const rulesOf = async (): Promise<Robots> => {
    const { status, text } = await answered(`${origin}/robots.txt`);
    if (status !== 200 && status !== 404) {
      throw new SiteStoppedError(`${origin}/robots.txt answered ${status}`);
    }
    return robotsOf(status === 200 ? text : "");
  };

  const readNow = async (url: string, mayBeGone: boolean): Promise<SiteAnswer> => {
    robots ??= await rulesOf();
    if (!isAllowed(robots, url)) {
      throw new SiteStoppedError(`robots.txt bars ${url}`);
    }
    await parts.pause(Math.max(gapMs, robots.delayMs));
    const answer = await answered(url);
    if (answer.status !== 200 && !(mayBeGone && answer.status === 404)) {
      throw new SiteStoppedError(`${url} answered ${answer.status}`);
    }
    return answer;
  };

  let last: Promise<unknown> = Promise.resolve();
  /** Once a read has failed, every later one fails with it, unsent. */
  const inTurn = (url: string, mayBeGone = false): Promise<SiteAnswer> => {
    const turn = last.then(() => readNow(url, mayBeGone));
    last = turn;
    return turn;
  };
  return {
    read: async (url: string): Promise<string> => (await inTurn(url)).text,
    /** A file's bytes, or null for one that is gone, which stops no later read. */
    async readFile(url: string): Promise<Uint8Array | null> {
      const { status, bytes } = await inTurn(url, true);
      if (status === 404) {
        return null;
      }
      if (bytes === undefined) {
        throw new Error(`${url} came as text alone`);
      }
      return bytes;
    },
  };
}

type Reader = ReturnType<typeof createPoliteSite>;
export type PoliteSite = Pick<Reader, "read">;
export type PoliteFiles = Pick<Reader, "readFile">;

export const REAL_PARTS: PoliteSiteParts = {
  async fetch(url) {
    const answer = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const bytes = await answer.bytes();
    return { status: answer.status, text: new TextDecoder().decode(bytes), bytes };
  },
  pause: (ms) => Bun.sleep(ms),
};
