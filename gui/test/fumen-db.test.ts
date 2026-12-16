import { describe, expect, test } from "bun:test";

import {
  FumenDbError,
  parseChartPage,
  parseDifficultyTable,
  readKept,
  type Supplement,
  sameSongs,
  updateSupplement,
} from "../scripts/abth-cdn/fumen-db";

const row = (value: string, songNo: number, level: number, title: string) =>
  `<div class="table table_grid_difficulty filter_selector genre_namco star10 crown_none" data-value="${value}"><span>x</span> <a href="/song/${songNo}-${level}/">${title}</a></div>`;

const TABLE = [
  row("10.5", 1531, 4, "Made &amp; Up"),
  row("11.2", 1531, 5, "Made &amp; Up"),
  row("9.9", 1, 4, "Has one"),
  row("9.0", 2, 3, "Not an Oni"),
].join("\n");

const page = (parts: { constant?: string; notes?: string; radar?: string }) => `
<span class="score_const_origin" id="score_const_origin">${parts.constant ?? "10.5"}</span>
<div class="song_info_area">
  <img src="/img/title_combo.png"><p>${parts.notes ?? "639"}</p>
  <img src="/img/title_rollTime.png"><p>5.095<span>秒</span></p>
  <img src="/img/title_balloonNum.png"><p>58</p>
</div>
<script>const chart_datas = { ${
  parts.radar ??
  "radar_compound: '17.37', radar_density_ave: '43.8', radar_density_inst: '63.55', radar_change_hs: '0', radar_change_bpm: '0', radar_division: '73.23'"
}, song_name: "x" };</script>`;

const NOW = new Date("2026-12-14T00:00:00.000Z");
const ago = (days: number) => new Date(NOW.getTime() - days * 86_400_000).toISOString();

const CHART = {
  constant: 10.5,
  totalNotes: 639,
  rollSeconds: 5.095,
  balloonCount: 58,
  composite: 17.37,
  avgDensity: 43.8,
  instDensity: 63.55,
  separation: 73.23,
  bpmChange: 0,
  hsChange: 0,
};
const keptOf = (readAt: string, difficultyReadAt: string, constant = 10.5): Supplement => ({
  source: "https://fumen-database.com/",
  credit: "c",
  difficultyReadAt,
  songs: [{ id: 1531, title: "Made & Up", constants: { oni: { ...CHART, constant, readAt } } }],
});
const FEED = [
  {
    id: 1,
    title: "Has one",
    constants: { oni: { ...CHART, constant: 9.9 } },
  },
];

function fakeSite(pages: Record<string, string>) {
  const asked: string[] = [];
  let pauses = 0;
  return {
    asked,
    pauses: () => pauses,
    get: async (url: string) => {
      asked.push(url);
      const found = pages[url.replace("https://fumen-database.com", "")];
      if (found === undefined) {
        throw new FumenDbError(`${url} answered 404`);
      }
      return found;
    },
    pause: async () => {
      pauses += 1;
    },
  };
}

const SITE = {
  "/difficulty": TABLE,
  "/song/1531-4/": page({}),
  "/song/1531-5/": page({ constant: "11.2", notes: "900" }),
};

describe("parseDifficultyTable", () => {
  test("reads each Oni and Ura chart with its constant, title and song number", () => {
    expect(parseDifficultyTable(TABLE)).toEqual([
      { songNo: 1531, level: 4, title: "Made & Up", constant: 10.5 },
      { songNo: 1531, level: 5, title: "Made & Up", constant: 11.2 },
      { songNo: 1, level: 4, title: "Has one", constant: 9.9 },
    ]);
  });

  test("reads nothing from a page that holds no row", () => {
    expect(parseDifficultyTable("<html>robot check</html>")).toEqual([]);
  });
});

describe("parseChartPage", () => {
  test("reads the constant, notes, rolls, balloons and radar", () => {
    expect(parseChartPage(page({}), "t")).toEqual({ ...CHART, readAt: "t" });
  });

  test("reads an empty radar as zeros", () => {
    const empty = parseChartPage(
      page({
        radar:
          "radar_compound: '', radar_density_ave: '', radar_density_inst: '', radar_change_hs: '', radar_change_bpm: '', radar_division: ''",
      }),
      "t",
    );
    expect(empty).toMatchObject({ composite: 0, avgDensity: 0, separation: 0, hsChange: 0 });
  });

  test("takes a missing roll or balloon line as zero", () => {
    const bare = page({}).replace(
      /<img src="\/img\/title_(rollTime|balloonNum).png"><p>[\s\S]*?<\/p>/g,
      "",
    );
    expect(parseChartPage(bare, "t")).toMatchObject({ rollSeconds: 0, balloonCount: 0 });
  });

  test("takes an empty roll or balloon line as zero", () => {
    const empty = page({})
      .replace("<p>5.095<span>秒</span></p>", "<p><span>秒</span></p>")
      .replace("<p>58</p>", "<p></p>");
    expect(parseChartPage(empty, "t")).toMatchObject({ rollSeconds: 0, balloonCount: 0 });
  });

  test.each([
    ["a robot check", "<html>Are you a robot?</html>"],
    ["no constant", page({}).replaceAll("score_const_origin", "other")],
    ["no notes", page({ notes: "" })],
    ["no notes counted", page({ notes: "0" })],
    ["notes that are no number", page({ notes: "many" })],
    ["no radar", page({ radar: "" })],
  ])("reads nothing from a page with %s", (_name, html) => {
    expect(parseChartPage(html, "t")).toBeNull();
  });
});

describe("updateSupplement", () => {
  test("reads the table and the pages of the charts OurTaiko lacks, 5 s apart", async () => {
    const site = fakeSite(SITE);
    const { file, summary } = await updateSupplement({ kept: null, feed: FEED, now: NOW, ...site });
    expect(site.asked).toEqual([
      "https://fumen-database.com/difficulty",
      "https://fumen-database.com/song/1531-4/",
      "https://fumen-database.com/song/1531-5/",
    ]);
    expect(site.pauses()).toBe(2);
    expect(file.difficultyReadAt).toBe(NOW.toISOString());
    expect(file.songs).toEqual([
      {
        id: 1531,
        title: "Made & Up",
        constants: {
          oni: { ...CHART, readAt: NOW.toISOString() },
          ura: { ...CHART, constant: 11.2, totalNotes: 900, readAt: NOW.toISOString() },
        },
      },
    ]);
    expect(summary).toBe("FumenDB has 3 charts, OurTaiko lacks 2, pages read 2, charts kept 0");
  });

  test("keeps the kept charts and reads nothing when the table was read within a day", async () => {
    const kept = keptOf(ago(2), ago(0.5));
    const site = fakeSite({});
    const { file } = await updateSupplement({ kept, feed: FEED, now: NOW, ...site });
    expect(site.asked).toEqual([]);
    expect(file).toEqual({ ...kept, credit: file.credit });
  });

  test("drops a kept chart OurTaiko now has, without reading the table", async () => {
    const feed = [...FEED, { id: 1531, constants: { oni: { ...CHART } } }];
    const { file } = await updateSupplement({
      kept: keptOf(ago(2), ago(0.5)),
      feed,
      now: NOW,
      ...fakeSite({}),
    });
    expect(file.songs).toEqual([]);
  });

  test("reads a page only for a chart not kept, whose constant moved, or 30 days old", async () => {
    const table = [
      row("10.5", 1531, 4, "Made &amp; Up"),
      row("11.2", 1531, 5, "Made &amp; Up"),
      row("12.0", 1600, 4, "Moved"),
      row("8.0", 1700, 4, "Old"),
    ].join("");
    const chart = (constant: number, readAt: string) => ({ ...CHART, constant, readAt });
    const kept: Supplement = {
      source: "s",
      credit: "c",
      difficultyReadAt: ago(2),
      songs: [
        { id: 1531, title: "Made & Up", constants: { oni: chart(10.5, ago(5)) } },
        { id: 1600, title: "Moved", constants: { oni: chart(11.0, ago(5)) } },
        { id: 1700, title: "Old", constants: { oni: chart(8.0, ago(30)) } },
      ],
    };
    const site = fakeSite({
      "/difficulty": table,
      "/song/1531-5/": page({ constant: "11.2" }),
      "/song/1600-4/": page({ constant: "12.0" }),
      "/song/1700-4/": page({ constant: "8.0" }),
    });
    const { file, summary } = await updateSupplement({ kept, feed: FEED, now: NOW, ...site });
    expect(site.asked.slice(1)).toEqual([
      "https://fumen-database.com/song/1531-5/",
      "https://fumen-database.com/song/1600-4/",
      "https://fumen-database.com/song/1700-4/",
    ]);
    expect(file.songs.map((song) => song.id)).toEqual([1531, 1600, 1700]);
    expect(file.songs[0]?.constants.oni?.readAt).toBe(ago(5));
    expect(summary).toBe("FumenDB has 4 charts, OurTaiko lacks 4, pages read 3, charts kept 1");
  });

  test("drops a kept chart the table no longer lists", async () => {
    const site = fakeSite({ ...SITE, "/difficulty": row("9.9", 1, 4, "Has one") });
    const { file } = await updateSupplement({
      kept: keptOf(ago(2), ago(2)),
      feed: FEED,
      now: NOW,
      ...site,
    });
    expect(file.songs).toEqual([]);
  });

  test.each([
    ["a status", {}],
    ["a table with no chart", { ...SITE, "/difficulty": "<html>robot check</html>" }],
    ["a page that does not read", { ...SITE, "/song/1531-5/": "<html>robot check</html>" }],
  ])("ends with %s that fails", async (_name, pages) => {
    await expect(
      updateSupplement({ kept: null, feed: FEED, now: NOW, ...fakeSite(pages) }),
    ).rejects.toBeInstanceOf(FumenDbError);
  });

  test("ends when OurTaiko's feed is no list", async () => {
    await expect(
      updateSupplement({ kept: null, feed: {}, now: NOW, ...fakeSite(SITE) }),
    ).rejects.toBeInstanceOf(FumenDbError);
  });
});

describe("kept files", () => {
  test("sameSongs ignores when charts and the table were read", () => {
    expect(sameSongs(keptOf(ago(1), ago(1)), keptOf(ago(9), ago(9)))).toBe(true);
    expect(sameSongs(keptOf(ago(1), ago(1)), keptOf(ago(1), ago(1), 10.6))).toBe(false);
    expect(sameSongs(null, keptOf(ago(1), ago(1)))).toBe(false);
    expect(sameSongs(null, { ...keptOf(ago(1), ago(1)), songs: [] })).toBe(true);
  });

  test("readKept takes a file as written and nothing else", () => {
    const written = JSON.parse(JSON.stringify(keptOf(ago(1), ago(1))));
    expect(readKept(written)?.songs).toEqual(keptOf(ago(1), ago(1)).songs);
    expect(readKept(null)).toBeNull();
    expect(readKept({ songs: [] })).toBeNull();
    const broken = { ...written, songs: [{ id: 1, constants: { oni: { constant: 1 } } }, 5] };
    expect(readKept(broken)?.songs).toEqual([]);
  });
});
