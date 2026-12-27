import { describe, expect, test } from "bun:test";

import {
  createPoliteSite,
  isAllowed,
  robotsOf,
  type SiteAnswer,
  SiteStoppedError,
} from "../scripts/abth-cdn/song-list/polite-site";

const ORIGIN = "https://songs.example";
const GAP_MS = 10_000;

function siteWith(answers: Readonly<Record<string, SiteAnswer>>) {
  const steps: string[] = [];
  const site = createPoliteSite(ORIGIN, GAP_MS, {
    fetch: async (url) => {
      steps.push(new URL(url).pathname);
      return answers[new URL(url).pathname] ?? { status: 404, text: "" };
    },
    pause: async (ms) => {
      steps.push(`wait ${ms}`);
    },
  });
  return { site, steps };
}

const page = (text: string): SiteAnswer => ({ status: 200, text });

describe("isAllowed", () => {
  const robots = robotsOf(
    ["User-agent: other", "Disallow: /", "User-agent: *", "Disallow: /*?", "Allow: /list?all"].join(
      "\n",
    ),
  );

  test.each([
    ["/list", true],
    ["/list?page=2", false],
    ["/list?all", true],
  ] as const)("answers for %s: %p", (path, allowed) => {
    expect(isAllowed(robots, `${ORIGIN}${path}`)).toBe(allowed);
  });
});

describe("createPoliteSite", () => {
  test("reads robots.txt first, then one page at a time with the gap before each", async () => {
    const { site, steps } = siteWith({ "/a": page("A"), "/b": page("B") });

    const read = await Promise.all([site.read(`${ORIGIN}/a`), site.read(`${ORIGIN}/b`)]);

    expect(read).toEqual(["A", "B"]);
    expect(steps).toEqual(["/robots.txt", `wait ${GAP_MS}`, "/a", `wait ${GAP_MS}`, "/b"]);
  });

  test("waits as long as robots.txt asks when that is longer", async () => {
    const { site, steps } = siteWith({
      "/robots.txt": page("User-agent: *\nCrawl-delay: 30"),
      "/a": page("A"),
    });

    await site.read(`${ORIGIN}/a`);

    expect(steps).toContain("wait 30000");
  });

  test("reads on past a file that is gone, but not past a refusal", async () => {
    const bytes = new Uint8Array([1, 2]);
    const { site } = siteWith({
      "/b.png": { status: 200, text: "", bytes },
      "/c.png": { status: 429, text: "" },
    });

    expect(await site.readFile(`${ORIGIN}/a.png`)).toBeNull();
    expect(await site.readFile(`${ORIGIN}/b.png`)).toEqual(bytes);
    await expect(site.readFile(`${ORIGIN}/c.png`)).rejects.toThrow(SiteStoppedError);
    await expect(site.readFile(`${ORIGIN}/b.png`)).rejects.toThrow(SiteStoppedError);
  });

  test("never sends for a page robots.txt bars", async () => {
    const { site, steps } = siteWith({ "/robots.txt": page("User-agent: *\nDisallow: /a") });

    await expect(site.read(`${ORIGIN}/a`)).rejects.toThrow(SiteStoppedError);
    expect(steps).toEqual(["/robots.txt"]);
  });

  test.each([
    ["a refusal", { status: 429, text: "" }],
    ["a robot check", page("<title>Just a moment...</title>")],
  ] as const)("sends nothing more after %s", async (_name, answer) => {
    const { site, steps } = siteWith({ "/a": answer, "/b": page("B") });

    const reads = await Promise.allSettled([site.read(`${ORIGIN}/a`), site.read(`${ORIGIN}/b`)]);

    expect(reads.map(({ status }) => status)).toEqual(["rejected", "rejected"]);
    expect(steps).not.toContain("/b");
  });
});
