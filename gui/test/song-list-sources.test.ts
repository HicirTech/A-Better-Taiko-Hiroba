import { describe, expect, test } from "bun:test";

import { eseSongOf } from "../scripts/abth-cdn/song-list/ese-songs";
import { type KeptSource, keptIn, keptText } from "../scripts/abth-cdn/song-list/kept-sources";
import { parseOfficialPage, readOfficialSongs } from "../scripts/abth-cdn/song-list/official-songs";
import { parseChinaSongs } from "../scripts/abth-cdn/song-list/ourtaiko-songs";
import type { PoliteSite } from "../scripts/abth-cdn/song-list/polite-site";
import { type EseRepository, readEseSongs } from "../scripts/abth-cdn/song-list/read-ese";
import { newsForTable, readTable } from "../scripts/abth-cdn/song-list/read-table";
import { readTaikoWikiSongs } from "../scripts/abth-cdn/song-list/taiko-wiki-songs";
import {
  DAILY_MS,
  type SourceReaders,
  updateSources,
} from "../scripts/abth-cdn/song-list/update-sources";
import {
  hasLeft,
  parseSongNoPage,
  readWikiwikiSongs,
  versionOf,
} from "../scripts/abth-cdn/song-list/wikiwiki-songs";

const NOW = new Date("2026-12-27T00:00:00.000Z");

/** A site whose pages are `pages`, by the end of their decoded address. */
function siteOf(pages: Readonly<Record<string, string>>): PoliteSite & { asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    read: async (url) => {
      asked.push(decodeURI(url));
      const found = Object.entries(pages).find(([end]) => decodeURI(url).endsWith(end));
      if (found === undefined) {
        throw new Error(`no page ${url}`);
      }
      return found[1];
    },
  };
}

const link = (page: string, text = page) => `<a title="収録曲/おに/${page}">${text}</a>`;
const cells = (...texts: string[]) => texts.map((text) => `<td>${text}</td>`).join("");
const songRow = (songNo: string, title: string, note = "", genre = "J-POP") =>
  `<tr>${cells(songNo, title, genre, "-", "-", "id", note)}</tr>`;
const table = (...rows: string[]) => `<table>${rows.join("")}</table>`;

describe("parseSongNoPage", () => {
  test("reads a row's title, page, genres and note", () => {
    const html = table(
      `<tr>${cells("12", link("つくり曲(版)", "つくり曲 &amp; 太鼓"), "J-POP", "ナムオリ", "-", "made", "～20/1/2　サヨナラ曲")}</tr>`,
    );

    expect(parseSongNoPage(html)).toEqual([
      {
        songNo: "12",
        title: "つくり曲 & 太鼓",
        page: "つくり曲(版)",
        genres: [1, 6],
        note: "～20/1/2 サヨナラ曲",
      },
    ]);
  });

  test("gives a number two songs held to the later one, and keeps the row after them whole", () => {
    const html = table(
      `<tr><td rowspan="2">7</td>${cells("いまの曲", "アニメ", "-", "-", "now", "18/3/15～")}</tr>`,
      `<tr>${cells("まえの曲", "J-POP", "-", "-", "old", "～18/3/15 サヨナラ曲")}</tr>`,
      songRow("8", "つぎの曲"),
    );

    expect(parseSongNoPage(html).map(({ songNo, title }) => [songNo, title])).toEqual([
      ["7", "いまの曲"],
      ["8", "つぎの曲"],
    ]);
  });

  test("leaves the mark of a page not written yet out of the title", () => {
    const html = table(songRow("9", '<span class="noexists">新しい曲？<a href="#">?</a></span>'));

    expect(parseSongNoPage(html)[0]?.title).toBe("新しい曲？");
  });
});

describe("readTable", () => {
  const FIRST = `<a title="収録曲/song_no/1～500">1～500</a><a title="収録曲/song_no/501～1000">501～1000</a>`;
  const levels = { easy: 1, normal: 2, hard: 3, oni: 4, ura: null };
  const official = (...titles: string[]) => ({
    official: {
      readAt: "",
      triedAt: "",
      version: null,
      songs: titles.map((title) => ({ title, subtitle: "", genres: [1 as const], levels })),
    },
  });
  const rowOf = (songNo: string, title: string, note = "") => ({
    songNo,
    title,
    page: title,
    genres: [1 as const],
    note,
  });
  const kept = (version: string, ...songs: ReturnType<typeof rowOf>[]) => ({
    readAt: "",
    triedAt: "",
    version,
    songs,
  });
  const site = () =>
    siteOf({
      "収録曲/song_no": `${FIRST}${table(songRow("1001", "新曲"))}`,
      "収録曲/song_no/1～500": table(songRow("3", "三", "～26/12/1 サヨナラ曲")),
      "収録曲/song_no/501～1000": table(songRow("600", "六百")),
    });
  const pagesOf = ({ asked }: { asked: string[] }) =>
    asked.map((url) => url.split("song_no").at(-1));
  const songs = [
    rowOf("3", "三"),
    rowOf("600", "六百"),
    rowOf("999", "六百", "挑戦！闇のドンチャレ用"),
    rowOf("1000", "限定"),
  ];

  test("reads the whole table the first time", async () => {
    const wiki = site();

    await readTable(wiki, undefined, official("三"), NOW);

    expect(pagesOf(wiki)).toEqual(["", "/1～500", "/501～1000"]);
  });

  test("asks for nothing while the official list and the table hold the same songs", async () => {
    const wiki = site();

    const read = await readTable(wiki, kept("1000", ...songs), official("三", "六百"), NOW);

    expect(read).toBeNull();
    expect(wiki.asked).toEqual([]);
  });

  test("tells a run that does not read it which songs are worth a read", () => {
    const wikiwiki = kept("1000", ...songs);

    expect(newsForTable({ wikiwiki, ...official("三", "六百") }, NOW)).toBeNull();
    expect(newsForTable({ wikiwiki, ...official("六百", "新曲") }, NOW)).toContain("新曲, #3");
  });

  test("reads only the first page for a song that is new", async () => {
    const wiki = site();
    const now = official("三", "六百", "新曲");

    const read = await readTable(wiki, kept("1000", ...songs), now, NOW);

    expect(pagesOf(wiki)).toEqual([""]);
    expect(read?.songs.map(({ songNo }) => songNo)).toEqual(["3", "600", "999", "1000", "1001"]);
    expect(read?.version).toBe("1000");
  });

  test("reads the page of a song the official list drops, for its note", async () => {
    const wiki = site();

    const read = await readTable(wiki, kept("1000", ...songs), official("六百"), NOW);

    expect(pagesOf(wiki)).toEqual(["", "/1～500"]);
    expect(read?.songs[0]?.note).toBe("～26/12/1 サヨナラ曲");
  });

  test("reads the page of a song that comes back", async () => {
    const wiki = site();
    const left = [rowOf("3", "三", "～20/1/1 サヨナラ曲"), ...songs.slice(1)];

    await readTable(wiki, kept("1000", ...left), official("三", "六百"), NOW);

    expect(pagesOf(wiki)).toEqual(["", "/1～500"]);
  });
});

test("versionOf names what a page adds in brackets to the title, not the title's own", () => {
  const song = { songNo: "1", title: "曲", genres: [], note: "" };

  expect(versionOf({ ...song, page: "曲(だれか)" })).toBe("だれか");
  expect(versionOf({ ...song, title: "曲(版)", page: "曲(版)" })).toBeNull();
});

describe("readWikiwikiSongs", () => {
  test("takes an older number from its own page, not from the first page's unsure list", async () => {
    const site = siteOf({
      "収録曲/song_no": `<a title="収録曲/song_no/1～500">1～500</a>${table(songRow("3", "不明"), songRow("501", "五百一"))}`,
      "収録曲/song_no/1～500": table(songRow("3", "三")),
    });

    const songs = await readWikiwikiSongs(site, [], () => true);

    expect(songs.map(({ songNo, title }) => [songNo, title])).toEqual([
      ["3", "三"],
      ["501", "五百一"],
    ]);
  });
});

test.each([
  ["", false],
  ["18/3/15～", false],
  ["～22/11/22 サヨナラ曲", true],
  ["18/3/15～21/2/21 サヨナラ曲", true],
  ["～21/8/24 サヨナラ曲 26/7/22～", false],
  ["～27/1/20 サヨナラ曲", false],
])("reads the note %p as left: %p", (note, left) => {
  expect(hasLeft(note, NOW)).toBe(left);
});

const officialRow = (title: string, subtitle: string, levels: readonly string[]) =>
  `<tr><th> ${title} <span class="new">NEW!</span><span class="icoMedal">MEDAL</span><p>${subtitle}</p></th>${cells("", ...levels)}</tr>`;

describe("the official list", () => {
  test("reads a song's title, subtitle and star levels, with no mark beside it", () => {
    const html = `<table><tr><th>曲名</th></tr>${officialRow("つくり曲", "だれか", ["1", "3", "5", "8", "-"])}</table>`;

    expect(parseOfficialPage(html, 3)).toEqual([
      {
        title: "つくり曲",
        subtitle: "だれか",
        genres: [3],
        levels: { easy: 1, normal: 3, hard: 5, oni: 8, ura: null },
      },
    ]);
  });

  test("lists a song of several genres once, under each", async () => {
    const levels = ["1", "2", "3", "4", "-"];
    const page = (title: string) => `<table>${officialRow(title, "", levels)}</table>`;
    const own = ["kids", "vocaloid", "game", "namco", "variety", "classic"];
    const site = siteOf({
      "pops.php": page("共通"),
      "anime.php": page("共通"),
      ...Object.fromEntries(own.map((name) => [`${name}.php`, page(name)])),
    });

    const songs = await readOfficialSongs(site);

    expect(songs).toHaveLength(1 + own.length);
    expect(songs[0]).toMatchObject({ title: "共通", genres: [1, 2] });
  });

  test("fails on a page with no song rather than losing a genre", async () => {
    await expect(readOfficialSongs(siteOf({ "pops.php": "<html></html>" }))).rejects.toThrow(
      "pops",
    );
  });
});

test("parseChinaSongs leaves out an entry with no number or name", () => {
  const text = JSON.stringify([
    { id: 5, song_name_jp: "曲", song_name: "歌" },
    { id: "6", song_name_jp: "曲", song_name: "歌" },
    { id: 7, song_name_jp: "曲" },
  ]);

  expect(parseChinaSongs(text)).toEqual([{ songNo: "5", title: "曲", titleZh: "歌" }]);
});

const TJA = `\uFEFFTITLE:Made Up
TITLEZH:编的歌
SUBTITLE:--Somebody
BPM:120
COURSE:Oni
LEVEL:8
#START
1111,
#BPMCHANGE 240
1111,
#END
COURSE:Oni
STYLE:Double
LEVEL:10
#START P1
#BPMCHANGE 999
1,
#END
COURSE:Hard
LEVEL:5
#START
1010,
#END`;

test("eseSongOf reads names, levels, tempos and notes, a two-player chart left out", () => {
  expect(eseSongOf("5", "A.tja", TJA)).toEqual({
    songNo: "5",
    path: "A.tja",
    titles: ["Made Up"],
    titleZh: "编的歌",
    subtitle: "Somebody",
    levels: { easy: null, normal: null, hard: 5, oni: 8, ura: null },
    bpm: { min: 120, max: 240 },
    charts: {
      hard: { maxCombo: 2, playTime: 1, branched: false },
      oni: { maxCombo: 8, playTime: 2.75, branched: false },
    },
    twoPlayerOnly: [],
  });
});

test("eseSongOf names the charts that are for two players alone", () => {
  const tja = "COURSE:Oni\nLEVEL:2\nSTYLE:Double\n#START P1\n1,\n#END\n#START P2\n2,\n#END";

  expect(eseSongOf(null, "A.tja", tja)).toMatchObject({ charts: {}, twoPlayerOnly: ["oni"] });
});

describe("readEseSongs", () => {
  const MAP = JSON.stringify({ "5": "01 Pop\\A\\A.tja", "6": "02 Anime\\B\\B.tja" });
  const site = () => siteOf({ ese_mapping: MAP });
  const eseWith = (files: Readonly<Record<string, string>>, commit = "abc") => {
    let clones = 0;
    const repository: EseRepository = {
      commit: async () => commit,
      cloned: async (use) => {
        clones += 1;
        return use({ paths: Object.keys(files), textOf: (path) => files[path] ?? null });
      },
    };
    return { repository, clones: () => clones };
  };

  test("clones nothing while neither ESE nor the map has moved", async () => {
    const { repository, clones } = eseWith({ "01 Pop/A/A.tja": TJA });
    const first = await readEseSongs(site(), repository, undefined);
    const kept = {
      readAt: "",
      triedAt: "",
      version: first?.version ?? null,
      songs: first?.songs ?? [],
    };

    expect(await readEseSongs(site(), repository, kept)).toBeNull();
    expect(clones()).toBe(1);
  });

  test("keeps what a file last said when the map lags behind its move", async () => {
    const moved = eseSongOf("6", "02 Anime/B/B.tja", TJA);
    const kept: KeptSource<"ese"> = { readAt: "", triedAt: "", version: "older", songs: [moved] };

    const read = await readEseSongs(site(), eseWith({ "01 Pop/A/A.tja": TJA }).repository, kept);

    expect(read?.songs.map(({ songNo, path }) => [songNo, path])).toEqual([
      ["5", "01 Pop/A/A.tja"],
      ["6", null],
    ]);
  });

  test("keeps the files the map does not name with no number, but for those with no chart", async () => {
    const files = {
      "01 Pop/A/A.tja": TJA,
      "09 Namco Original/New/New.tja": TJA,
      "11 Dan Dojo/Dan.tja": "TITLE:Dan",
    };

    const read = await readEseSongs(site(), eseWith(files).repository, undefined);

    expect(read?.songs.map(({ songNo, path }) => [songNo, path])).toEqual([
      ["5", "01 Pop/A/A.tja"],
      [null, "09 Namco Original/New/New.tja"],
    ]);
  });
});

const wikiEntry = (songNo: string, fields: object = {}) => ({
  songNo,
  title: `曲${songNo}`,
  courses: {
    oni: {
      level: 7,
      maxCombo: 300,
      playTime: 90,
      images: ["https://a.example/x.png", "https://file.taiko.wiki/x.png"],
    },
  },
  ...fields,
});

describe("readTaikoWikiSongs", () => {
  test("asks for the changes alone, and keeps a song taiko.wiki deletes", async () => {
    const all = siteOf({ "song/all": JSON.stringify([wikiEntry("1"), wikiEntry("2")]) });
    const { songs, version } = await readTaikoWikiSongs(all, undefined);
    const after = Date.parse("2026-12-25T00:00:00.000Z");
    const changes = siteOf({
      [`?after=${after}`]: JSON.stringify([
        wikiEntry("1", { titleEn: "One" }),
        wikiEntry("2", { isDeleted: 1 }),
      ]),
    });

    const readAt = "2026-12-26T00:00:00.000Z";
    const kept = { readAt, triedAt: readAt, version, songs };
    const read = (await readTaikoWikiSongs(changes, kept)).songs;

    expect(read.map(({ songNo, titleEn }) => [songNo, titleEn])).toEqual([
      ["1", "One"],
      ["2", null],
    ]);
    expect(read[0]?.charts.oni?.images).toEqual(["https://file.taiko.wiki/x.png"]);
  });

  test("asks for every song again when what is kept of one was less", async () => {
    const all = siteOf({ "song/all": JSON.stringify([wikiEntry("1")]) });
    const older = { readAt: "2026-12-26T00:00:00.000Z", triedAt: "", version: null, songs: [] };

    await readTaikoWikiSongs(all, older);

    expect(all.asked[0]).not.toContain("after");
  });
});

describe("updateSources", () => {
  const china = (count: number) =>
    Array.from({ length: count }, (_, at) => ({
      songNo: String(at + 1),
      title: "a",
      titleZh: "b",
    }));
  const nothing = { everyMs: DAILY_MS, read: async () => null };
  const readersWith = (ourtaiko: SourceReaders["ourtaiko"]): SourceReaders => ({
    wikiwiki: nothing,
    official: nothing,
    ese: nothing,
    taikoWiki: nothing,
    ourtaiko,
  });
  const kept: KeptSource<"ourtaiko"> = {
    readAt: "2026-12-25T00:00:00.000Z",
    triedAt: "2026-12-25T00:00:00.000Z",
    version: null,
    songs: china(100),
  };

  test("reads a source that is due and dates the read", async () => {
    const readers = readersWith({
      everyMs: DAILY_MS,
      read: async () => ({ songs: china(101), version: null }),
    });

    const updated = await updateSources(readers, { ourtaiko: kept }, NOW);

    expect(updated.kept.ourtaiko?.readAt).toBe(NOW.toISOString());
    expect(updated.kept.ourtaiko?.songs).toHaveLength(101);
  });

  test("leaves a source that has not moved dated as it was, to be looked at again", async () => {
    const updated = await updateSources(
      readersWith({ everyMs: DAILY_MS, read: async () => null }),
      { ourtaiko: kept },
      NOW,
    );

    expect(updated.kept.ourtaiko).toBe(kept);
  });

  test("reads songs kept in an older shape before they are due, and never lists them", async () => {
    const fresh = { ...kept, triedAt: "2026-12-26T12:00:00.000Z" };
    const readers = (read: SourceReaders["ourtaiko"]["read"]) =>
      readersWith({ everyMs: DAILY_MS, isCurrent: () => false, read });

    const read = readers(async () => ({ songs: china(101), version: null }));
    const failing = readers(() => Promise.reject(new Error("answered 503")));

    expect((await updateSources(read, { ourtaiko: fresh }, NOW)).kept.ourtaiko?.songs).toHaveLength(
      101,
    );
    expect((await updateSources(failing, { ourtaiko: fresh }, NOW)).kept.ourtaiko).toBeUndefined();
  });

  test("leaves a source that is not due unread", async () => {
    const fresh = { ...kept, triedAt: "2026-12-26T12:00:00.000Z" };
    const readers = readersWith({
      everyMs: DAILY_MS,
      read: () => Promise.reject(new Error("must not be read")),
    });

    const { kept: after, log } = await updateSources(readers, { ourtaiko: fresh }, NOW);

    expect(after.ourtaiko).toBe(fresh);
    expect(log.join()).not.toContain("must not be read");
  });

  test.each([
    ["fails", () => Promise.reject(new Error("answered 429"))],
    ["comes back cut short", async () => ({ songs: china(89), version: null })],
    ["comes back empty", async () => ({ songs: [], version: null })],
  ] as const)("keeps the last read of a source that %s", async (_name, read) => {
    const { kept: after, log } = await updateSources(
      readersWith({ everyMs: DAILY_MS, read }),
      { ourtaiko: kept },
      NOW,
    );

    // Dated as asked, so a site that refuses is not asked again before its next turn.
    expect(after.ourtaiko).toEqual({ ...kept, triedAt: NOW.toISOString() });
    expect(log.some((line) => line.startsWith("ourtaiko: failed"))).toBe(true);
  });
});

test("a kept source reads back as it was written, and other text as none", () => {
  const source: KeptSource<"ourtaiko"> = {
    readAt: "2026-12-25T00:00:00.000Z",
    triedAt: "2026-12-25T00:00:00.000Z",
    version: null,
    songs: [{ songNo: "1", title: "a", titleZh: "b" }],
  };

  expect(keptIn<"ourtaiko">(keptText(source))).toEqual(source);
  expect(keptIn("{}")).toBeNull();
  expect(keptIn("<html>")).toBeNull();
});
