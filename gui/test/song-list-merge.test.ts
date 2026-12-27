import { describe, expect, test } from "bun:test";
import type { CatalogueSong } from "@abth/core";

import type { EseSong } from "../scripts/abth-cdn/song-list/ese-songs";
import { matchOfficial } from "../scripts/abth-cdn/song-list/match-official";
import { mergeSongs, type SourceSongs } from "../scripts/abth-cdn/song-list/merge-songs";
import type { OfficialSong } from "../scripts/abth-cdn/song-list/official-songs";
import type { WikiwikiSong } from "../scripts/abth-cdn/song-list/wikiwiki-songs";

const NOW = new Date("2026-12-27T00:00:00.000Z");
const NONE = { easy: null, normal: null, hard: null, oni: null, ura: null } as const;

const row = (fields: Partial<WikiwikiSong> = {}): WikiwikiSong => ({
  songNo: "5",
  title: "つくり曲",
  page: "つくり曲",
  genres: [1],
  note: "",
  ...fields,
});
const listed = (fields: Partial<OfficialSong> = {}): OfficialSong => ({
  title: "つくり曲",
  subtitle: "公式の人",
  genres: [1],
  levels: { ...NONE, oni: 8 },
  ...fields,
});
const ese = (fields: Partial<EseSong> = {}): EseSong => ({
  songNo: "5",
  path: "01 Pop/A/A.tja",
  titles: ["つくり曲"],
  titleZh: "ESE名",
  subtitle: "ESE artist",
  levels: { ...NONE, oni: 7, ura: 9 },
  bpm: { min: 120, max: 180 },
  charts: { oni: { maxCombo: 400, playTime: 90, branched: true } },
  twoPlayerOnly: [],
  ...fields,
});
const wiki = (fields: Partial<CatalogueSong> = {}): CatalogueSong => ({
  songNo: "5",
  title: "つくり曲",
  titleEn: "Made Up",
  titleZh: "维基名",
  romaji: "Tsukurikyoku",
  artists: ["Somebody"],
  genres: [1],
  levels: { ...NONE, oni: 6 },
  bpm: { min: 121, max: 181, wobbles: true },
  charts: { ...NONE, oni: { maxCombo: 401, playTime: 91, branched: false, images: [] } },
  ...fields,
});
const merged = (sources: Partial<SourceSongs>) =>
  mergeSongs(
    { wikiwiki: [row()], official: [], ourtaiko: [], ese: [], taikoWiki: [], ...sources },
    NOW,
  );

describe("mergeSongs", () => {
  test("takes each fact from the first source that gives it, and says which", () => {
    const { songs } = merged({
      official: [listed()],
      ourtaiko: [{ songNo: "5", title: "つくり曲", titleZh: "国服名" }],
      ese: [ese()],
      taikoWiki: [wiki()],
    });

    expect(songs).toEqual([
      {
        songNo: "5",
        title: "つくり曲",
        titleEn: "Made Up",
        titleZh: "国服名",
        romaji: "Tsukurikyoku",
        artists: ["Somebody"],
        genres: [1],
        levels: { ...NONE, oni: 8 },
        bpm: { min: 120, max: 180, wobbles: true },
        charts: { ...NONE, oni: { maxCombo: 400, playTime: 90, branched: true } },
        left: false,
        from: {
          titleEn: "taikoWiki",
          titleZh: "ourtaiko",
          artists: "taikoWiki",
          genres: "official",
          bpm: "ese",
          levels: "official",
          charts: { oni: "ese" },
        },
      },
    ]);
  });

  test("falls back source by source for a song the first ones lack", () => {
    const { songs } = merged({ taikoWiki: [wiki({ artists: [] })], ese: [ese({ levels: NONE })] });

    expect(songs[0]).toMatchObject({
      titleZh: "维基名",
      artists: ["ESE artist"],
      levels: { oni: 6 },
      from: { titleZh: "taikoWiki", artists: "ese", levels: "taikoWiki" },
    });
  });

  test("takes the genres from the official list, whose pages match Hiroba's", () => {
    const official = [listed({ genres: [1, 6] })];

    expect(merged({ official }).songs[0]?.genres).toEqual([1, 6]);
    expect(merged({}).songs[0]).toMatchObject({ genres: [1], from: { genres: "wikiwiki" } });
  });

  test("lists a chart no source describes with its star level and nothing made up", () => {
    const { songs } = merged({ official: [listed()] });

    expect(songs[0]?.levels.oni).toBe(8);
    expect(songs[0]?.charts.oni).toEqual({ maxCombo: null, playTime: null, branched: null });
  });

  test("leaves out a name that only repeats the title", () => {
    const { songs } = merged({
      ourtaiko: [{ songNo: "5", title: "つくり曲", titleZh: "つくり曲" }],
    });

    expect(songs[0]?.titleZh).toBeNull();
  });

  test("keeps a song that left the game, marked, and drops one not announced", () => {
    const { songs } = merged({
      wikiwiki: [row({ note: "～20/1/2 サヨナラ曲" }), row({ songNo: "6", title: "非公開" })],
    });

    expect(songs.map(({ songNo, left }) => [songNo, left])).toEqual([["5", true]]);
  });

  test("lists a song only taiko.wiki numbers yet, once the wiki's table lags", () => {
    const { songs } = merged({
      wikiwiki: [row(), row({ songNo: "7", title: "非公開" })],
      taikoWiki: [wiki({ songNo: "7", title: "新しい曲" })],
    });

    expect(songs.map(({ songNo, title }) => [songNo, title])).toEqual([
      ["5", "つくり曲"],
      ["7", "新しい曲"],
    ]);
  });

  test("ties the official song to its own number, not to an event's copy of it", () => {
    const { songs, unmatchedOfficial } = merged({
      wikiwiki: [row(), row({ songNo: "8", note: "挑戦！闇のドンチャレ用" })],
      official: [listed()],
    });

    expect(unmatchedOfficial).toEqual([]);
    expect(songs.map(({ from }) => from.levels)).toEqual(["official", undefined]);
  });

  test("reports where the sources disagree", () => {
    const { disagreements } = merged({
      official: [listed()],
      ese: [ese()],
      taikoWiki: [wiki()],
    });

    expect(disagreements).toEqual([
      {
        songNo: "5",
        difficulty: "oni",
        fact: "level",
        said: { official: 8, ese: 7, taikoWiki: 6 },
      },
      { songNo: "5", difficulty: "oni", fact: "maxCombo", said: { ese: 400, taikoWiki: 401 } },
    ]);
  });
});

describe("mergeSongs, for a file OurTaiko's map does not name", () => {
  const official = [listed({ levels: { ...NONE, oni: 8 } })];
  const file = (fields: Partial<EseSong> = {}) =>
    ese({ songNo: null, levels: { ...NONE, oni: 8 }, ...fields });

  test("ties it to the song of its title, star levels and max combos", () => {
    const taikoWiki = [
      wiki({
        charts: { ...NONE, oni: { maxCombo: 400, playTime: 91, branched: false, images: [] } },
      }),
    ];
    const { songs, chartFiles, doubtfulCharts } = merged({ official, ese: [file()], taikoWiki });

    expect(chartFiles).toEqual({ "5": "01 Pop/A/A.tja" });
    expect(songs[0]?.from.charts).toEqual({ oni: "ese" });
    expect(doubtfulCharts).toEqual([]);
  });

  test.each([
    ["a star level differs", { ese: [file({ levels: { ...NONE, oni: 9 } })] }, "★9, not ★8"],
    ["a max combo differs", { ese: [file()], taikoWiki: [wiki()] }, "400 notes, not 401"],
    ["two files have the title", { ese: [file(), file({ path: "B.tja" })] }, "several files"],
    [
      "two songs have the title",
      {
        ese: [file()],
        official: [],
        wikiwiki: [row(), row({ songNo: "6" })],
        taikoWiki: [wiki({ levels: { ...NONE, oni: 8 } }), wiki({ songNo: "6" })],
      },
      "several songs",
    ],
    ["it is for two players alone", { ese: [file({ levels: NONE, charts: {} })] }, "★-, not ★8"],
  ])("leaves it untied, and says why, when %s", (_when, sources, why) => {
    const { chartFiles, doubtfulCharts } = merged({ official, ...sources });

    expect(chartFiles).toEqual({});
    expect(doubtfulCharts[0]?.why).toContain(why);
  });

  test("ties the new place of a file ESE moved, over what the map last had", () => {
    const { chartFiles } = merged({
      official,
      ese: [ese({ path: null }), file({ path: "B.tja" })],
    });

    expect(chartFiles).toEqual({ "5": "B.tja" });
  });

  test("leaves a song that has its file alone", () => {
    const { chartFiles } = merged({ official, ese: [ese(), file({ path: "B.tja" })] });

    expect(chartFiles).toEqual({ "5": "01 Pop/A/A.tja" });
  });

  test("names the picture to borrow for a chart ESE lacks, and none for one it has", () => {
    const images = ["https://file.taiko.wiki/x.png"];
    const oni = { maxCombo: 401, playTime: 91, branched: false, images };
    const taikoWiki = [wiki({ charts: { ...NONE, oni } })];

    expect(merged({ taikoWiki }).songs[0]?.charts.oni?.pictureFrom).toBe(
      "https://file.taiko.wiki/x.png",
    );
    expect(merged({ taikoWiki, ese: [ese()] }).songs[0]?.charts.oni?.pictureFrom).toBeUndefined();
  });
});

test("borrows no picture of a chart ESE has for two players alone, unless one was looked at", () => {
  const pictureOf = (image: string) => {
    const oni = { maxCombo: 401, playTime: 91, branched: false, images: [image] };
    const { songs } = merged({
      ese: [ese({ charts: {}, twoPlayerOnly: ["oni"] })],
      taikoWiki: [wiki({ charts: { ...NONE, oni } })],
    });
    return songs[0]?.charts.oni?.pictureFrom;
  };
  const seen = "https://file.taiko.wiki/img/107786d5-68af-4bb5-a860-c2bc66a72239";

  expect(pictureOf("https://file.taiko.wiki/x.png")).toBeUndefined();
  expect(pictureOf(seen)).toBe(seen);
});

describe("matchOfficial", () => {
  const numbered = (songNo: string, title: string, genres = [1], oni = 1) => ({
    songNo,
    titles: [title],
    genres,
    levels: { ...NONE, oni },
    version: null as string | null,
  });
  const numbersOf = (official: readonly OfficialSong[], songs: ReturnType<typeof numbered>[]) => {
    const { bySongNo, unmatched } = matchOfficial(official, songs);
    return { numbers: [...bySongNo.keys()], unmatched };
  };

  test("ties titles that differ only in width or punctuation", () => {
    expect(numbersOf([listed({ title: "ＡＢＣ！" })], [numbered("5", "abc!")]).numbers).toEqual([
      "5",
    ]);
    expect(
      numbersOf([listed({ title: "曲～その二" })], [numbered("5", "曲 -その二")]).numbers,
    ).toEqual(["5"]);
  });

  test("tells same-titled songs apart by genre", () => {
    const songs = [numbered("5", "同名", [1]), numbered("6", "同名", [6])];

    expect(numbersOf([listed({ title: "同名", genres: [6] })], songs).numbers).toEqual(["6"]);
  });

  test("tells same-titled songs of one genre apart by their star levels", () => {
    const songs = [numbered("5", "同名", [1], 8), numbered("6", "同名", [1], 10)];
    const later = listed({ title: "同名", levels: { ...NONE, oni: 10 } });

    expect(numbersOf([later], songs).numbers).toEqual(["6"]);
  });

  test("tells a song's versions apart by the singer the official list names", () => {
    const songs = [numbered("5", "同名"), { ...numbered("6", "同名"), version: "だれか" }];
    const original = listed({ title: "同名", subtitle: "" });
    const other = listed({ title: "同名", subtitle: "だれか / 太鼓の達人" });

    const { bySongNo, unmatched } = matchOfficial([other, original], songs);

    expect(bySongNo.get("5")).toBe(original);
    expect(bySongNo.get("6")).toBe(other);
    expect(unmatched).toEqual([]);
  });

  test("ties a title written with other kana or an accent", () => {
    expect(
      numbersOf([listed({ title: "あそびCafé" })], [numbered("5", "アソビcafe")]).numbers,
    ).toEqual(["5"]);
  });

  test("ties no song in doubt, nor two to one number", () => {
    const twins = [numbered("5", "同名"), numbered("6", "同名")];

    expect(numbersOf([listed({ title: "同名" })], twins)).toEqual({
      numbers: [],
      unmatched: ["同名"],
    });
    expect(
      numbersOf([listed(), listed({ subtitle: "別の人" })], [numbered("5", "つくり曲")]),
    ).toEqual({ numbers: [], unmatched: ["つくり曲", "つくり曲"] });
  });
});
