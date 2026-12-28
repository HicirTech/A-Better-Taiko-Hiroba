import { describe, expect, test } from "bun:test";

import { findGuides, findSongs } from "../src/find";
import { SITES, siteIn } from "../src/site";
import type { SiteSong } from "../src/song-list";

const SITE = siteIn("zh-Hans");

const NONE = { easy: null, normal: null, hard: null, oni: null, ura: null } as const;
const songOf = (songNo: string, fields: Partial<SiteSong> = {}): SiteSong => ({
  songNo,
  title: "つくり曲",
  titleEn: "Made Up",
  titleZh: "编的歌",
  romaji: null,
  artists: ["だれか"],
  genres: [1],
  levels: { ...NONE, oni: 8 },
  bpm: null,
  charts: NONE,
  facts: NONE,
  left: false,
  ...fields,
});

/** What a language may leave out of a guide's part, or say in lines, steps or by device instead. */
const EACH_LANGUAGES_OWN: ReadonlySet<string> = new Set(["words", "steps", "phone", "computer"]);

/** The names of all a language says, but for how it tells a guide's part. */
function shapeOf(words: unknown): unknown {
  return typeof words === "object" && words !== null
    ? Object.fromEntries(
        Object.entries(words)
          .filter(([name]) => !EACH_LANGUAGES_OWN.has(name))
          .map(([name, each]) => [name, shapeOf(each)]),
      )
    : typeof words;
}

describe("findSongs", () => {
  test.each(["编的", "つくり", "made"])("finds a song by %p, in any of its languages", (query) => {
    expect(findSongs(SITE, [songOf("1")], query).map(({ song }) => song.songNo)).toEqual(["1"]);
  });

  test("puts the songs that left the game after those still in it", () => {
    const songs = [songOf("9", { left: true }), songOf("3")];

    expect(findSongs(SITE, songs, "编的歌").map(({ song }) => song.songNo)).toEqual(["3", "9"]);
  });
});

describe("findGuides", () => {
  test("finds a page by its name, with the page itself first", () => {
    expect(findGuides(SITE, "成绩")[0]).toMatchObject({
      address: "guide-scores.html",
      title: "成绩",
    });
  });

  test("finds a part by its words, with the match marked", () => {
    const [found] = findGuides(SITE, "加入歌单");

    expect(found?.address).toBe("guide-scores.html#addToSet");
    const [start, end] = found?.words.bold[0] ?? [0, 0];
    expect(found?.words.text.slice(start, end)).toBe("加入歌单");
  });

  test("finds nothing for blank words", () => {
    expect(findGuides(SITE, "  ")).toEqual([]);
  });
});

test("every language says the same things, each guide part for part", () => {
  const [first, ...others] = SITES.map(({ words }) => shapeOf(words));

  for (const other of others) {
    expect(other).toEqual(first);
  }
});
