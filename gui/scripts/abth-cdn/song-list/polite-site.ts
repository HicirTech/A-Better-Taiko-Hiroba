import { USER_AGENT } from "../fumen-db";

const REQUEST_TIMEOUT_MS = 60_000;
const ROBOT_CHECK = /challenge-platform|cf[-_]chl|Just a moment|Attention Required/;

/** An answer that ends a site's reading for the run. */
export class SiteStoppedError extends Error {}

export interface SiteAnswer {
  readonly status: number;
  readonly text: string;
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

  const readNow = async (url: string): Promise<string> => {
    robots ??= await rulesOf();
    if (!isAllowed(robots, url)) {
      throw new SiteStoppedError(`robots.txt bars ${url}`);
    }
    await parts.pause(Math.max(gapMs, robots.delayMs));
    const { status, text } = await answered(url);
    if (status !== 200) {
      throw new SiteStoppedError(`${url} answered ${status}`);
    }
    return text;
  };

  let last: Promise<unknown> = Promise.resolve();
  return {
    /** The page's text; once a read has failed, every later one fails with it, unsent. */
    read(url: string): Promise<string> {
      const turn = last.then(() => readNow(url));
      last = turn;
      return turn;
    },
  };
}

export type PoliteSite = ReturnType<typeof createPoliteSite>;

export const REAL_PARTS: PoliteSiteParts = {
  async fetch(url) {
    const answer = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      redirect: "manual",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return { status: answer.status, text: await answer.text() };
  },
  pause: (ms) => Bun.sleep(ms),
};
