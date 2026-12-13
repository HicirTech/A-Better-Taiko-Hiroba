import { describe, expect, test } from "bun:test";

import {
  createTranslator,
  LOCALE_NAMES,
  LOCALES,
  type Locale,
  type MessageKey,
  type Messages,
} from "../src/index";
import { en } from "../src/messages/en";
import { ja } from "../src/messages/ja";
import { zhHans } from "../src/messages/zh-Hans";
import { zhHant } from "../src/messages/zh-Hant";

// What the checks of the catalogs read: each key's words as written, placeholders and all.
const CATALOGS: Readonly<Record<Locale, Messages>> = {
  en,
  ja,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
};

describe("createTranslator", () => {
  test("fills a parameter the message names", () => {
    const { t } = createTranslator("en");
    expect(t("profile.fetchedAt", { time: "12:00" })).toBe("Last updated 12:00");
  });

  test("fills a number parameter, zero included", () => {
    const { t } = createTranslator("en");
    expect(t("medal.count", { count: 0 })).toBe("Collected: 0");
  });

  test("asks each message for the parameters its words name, and no other", () => {
    const { t } = createTranslator("en");
    // @ts-expect-error: a message whose words name no parameter takes none.
    t("app.title", { name: "x" });
    // @ts-expect-error: a parameter is named as the words name it.
    t("medal.count", { total: 1 });
    expect(t("language.system", { name: "English" })).toBe("System default (English)");
  });

  test("says a message kept to be said later, with its parameters or with none", () => {
    const { say } = createTranslator("en");
    expect(say({ key: "medal.count", params: { count: 3 } })).toBe("Collected: 3");
    expect(say({ key: "app.title" })).toBe("A Better Taiko Hiroba");
  });

  test("keeps a site word it is given as written", () => {
    const { t } = createTranslator("en");
    expect(t("profile.dan", { dan: "九段" })).toBe("Dan-i: 九段");
  });

  test("leaves a placeholder without a parameter as written", () => {
    const { t } = createTranslator("en");
    // @ts-expect-error: called without its parameter on purpose, to see the placeholder kept.
    expect(t("profile.fetchedAt")).toContain("{time}");
  });

  test("defaults to English", () => {
    expect(createTranslator().locale).toBe("en");
  });
});

describe("the translator's formats", () => {
  test("writes a count as the locale groups it", () => {
    const { number } = createTranslator("en");
    expect([0, 12, 1234].map(number)).toEqual(["0", "12", "1,234"]);
  });

  test("writes a moment in the local zone, with the short month and neither year nor seconds", () => {
    const { dateTime } = createTranslator("en");
    const text = dateTime(new Date(2026, 9, 3, 16, 7, 54));
    expect(text).toStartWith("Oct 3, 4:07");
    expect(text).toEndWith("PM");
  });

  test("writes a date with no time of day, and a dash for no date", () => {
    const { date } = createTranslator("en");
    expect(date(new Date(2026, 9, 3, 16, 7, 54))).toBe("Oct 3");
    expect(date("no time")).toBe("—");
  });

  test.each([...LOCALES])("spells the month as %s writes its short name", (locale) => {
    const at = new Date(2026, 9, 3, 16, 17, 54);
    const month = new Intl.DateTimeFormat(locale, { month: "short" }).format(at);
    expect(createTranslator(locale).dateTime(at)).toContain(month);
  });

  test("writes a time of day to the second in the local zone, with no date", () => {
    const { time } = createTranslator("en");
    const text = time(new Date(2026, 9, 3, 16, 7, 54));
    expect(text).toStartWith("4:07:54");
    expect(text).toEndWith("PM");
    expect(time("no time")).toBe("—");
  });

  test("reads a Date, a number and an ISO string of one moment alike", () => {
    const { dateTime } = createTranslator("en");
    const at = "2026-09-28T03:04:05Z";
    expect(dateTime(Date.parse(at))).toBe(dateTime(at));
    expect(dateTime(new Date(at))).toBe(dateTime(at));
  });

  test.each([...LOCALES])("writes a moment it cannot read as a dash in %s", (locale) => {
    const { dateTime } = createTranslator(locale);
    expect([dateTime("not a time"), dateTime(Number.NaN), dateTime(new Date(""))]).toEqual([
      "—",
      "—",
      "—",
    ]);
  });
});

describe("the catalog", () => {
  test("carries these locales, in the picker's order", () => {
    expect([...LOCALES]).toEqual(["en", "ja", "zh-Hans", "zh-Hant"]);
  });

  test("names each locale in its own language", () => {
    expect(LOCALES.map((locale) => LOCALE_NAMES[locale])).toEqual([
      "English",
      "日本語",
      "简体中文",
      "繁體中文",
    ]);
  });
});

describe("the last-updated line", () => {
  type LineCase = [locale: Locale, line: string];
  test.each<LineCase>([
    ["en", "Last updated 12:00"],
    ["ja", "最終更新：12:00"],
    ["zh-Hans", "最后更新于 12:00"],
    ["zh-Hant", "最後更新於 12:00"],
  ])("is the time alone, with no note on Hiroba's own delay, in %s: %p", (locale, line) => {
    expect(createTranslator(locale).t("profile.fetchedAt", { time: "12:00" })).toBe(line);
  });
});

describe("the Costume page's name", () => {
  type NameCase = [locale: Locale, name: string];
  test.each<NameCase>([
    ["en", "Costume"],
    ["ja", "きせかえ"],
    ["zh-Hans", "换装"],
    ["zh-Hant", "換裝"],
  ])("is worded exactly so in %s: %p", (locale, name) => {
    expect(createTranslator(locale).t("nav.costume")).toBe(name);
  });
});

describe("the Nickname & title page's name", () => {
  type NameCase = [locale: Locale, name: string];
  test.each<NameCase>([
    ["en", "Nickname & title"],
    ["ja", "ドンだーネームと称号"],
    ["zh-Hans", "昵称与称号"],
    ["zh-Hant", "暱稱與稱號"],
  ])("is written as taiko.wiki words it, and as Hiroba does in ja, in %s: %p", (locale, name) => {
    expect(createTranslator(locale).t("nav.nameTitle")).toBe(name);
  });

  type NicknameCase = [locale: Locale, name: string];
  test.each<NicknameCase>([
    ["en", "Nickname"],
    ["ja", "ドンだーネーム"],
    ["zh-Hans", "昵称"],
    ["zh-Hant", "暱稱"],
  ])("calls the player's own name what taiko.wiki calls it in %s: %p", (locale, name) => {
    expect(createTranslator(locale).t("name.heading")).toBe(name);
  });

  const BANNED_NAME_WORD: Readonly<Record<Locale, RegExp>> = {
    en: /\bnames?\b/i,
    ja: /名前/,
    "zh-Hans": /名字/,
    "zh-Hant": /名字/,
  };
  const keysAboutTheNickname = (Object.keys(en) as MessageKey[]).filter(
    (key) =>
      key.startsWith("name.") ||
      key.startsWith("write.name.") ||
      key.startsWith("write.invalid.name"),
  );
  test.each([...LOCALES])(
    "words the player's name as its one term in every key about it in %s",
    (locale) => {
      const t = (key: MessageKey) => CATALOGS[locale][key];
      const plain = keysAboutTheNickname.filter((key) =>
        BANNED_NAME_WORD[locale].test(t(key).replace(/\{\w+\}/g, "")),
      );
      expect(plain).toEqual([]);
    },
  );

  type TitleCase = [locale: Locale, name: string];
  test.each<TitleCase>([
    ["en", "Title"],
    ["ja", "称号"],
    ["zh-Hans", "称号"],
    ["zh-Hant", "稱號"],
  ])("calls a title what the game terms call it in %s: %p", (locale, name) => {
    expect(createTranslator(locale).t("title.heading")).toBe(name);
  });
});

const paramsOf = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

type PerLanguage<T> = Readonly<Record<Locale, T>>;

const inEveryLanguage = <T>(value: T): PerLanguage<T> => ({
  en: value,
  ja: value,
  "zh-Hans": value,
  "zh-Hant": value,
});

const inEach = <T>(en: T, ja: T, zhHans: T, zhHant: T): PerLanguage<T> => ({
  en,
  ja,
  "zh-Hans": zhHans,
  "zh-Hant": zhHant,
});

const SAME_EVERYWHERE: readonly MessageKey[] = [
  "app.title",
  "medal.complete",
  "costume.id",
  "costume.item.label",
  "name.counter",
  "name.siteWarning",
  "song.level",
  "song.bpm",
  "picker.level",
  "settings.taikoWiki",
  "settings.github",
];

/** Messages that are just one game term, as each language writes it. */
const AS_WRITTEN: Readonly<Partial<Record<MessageKey, PerLanguage<string>>>> = {
  "panel.ranks": inEach("Score ranks", "スコアランク", "成绩排名", "成績排名"),
  "scoreRank.2": inEach("White Iki", "白粋", "白粹", "白粹"),
  "scoreRank.3": inEach("Bronze Iki", "銅粋", "铜粹", "銅粹"),
  "scoreRank.4": inEach("Silver Iki", "銀粋", "银粹", "銀粹"),
  "scoreRank.5": inEach("Gold Miyabi", "金雅", "金雅", "金雅"),
  "scoreRank.6": inEach("Pink Miyabi", "桃雅", "粉雅", "粉雅"),
  "scoreRank.7": inEach("Purple Miyabi", "紫雅", "紫雅", "紫雅"),
  "scoreRank.8": inEach("Rainbow Kiwami", "虹極", "虹极", "虹極"),
  "dan.1": inEach("5th Kyu", "五級", "五级", "五級"),
  "dan.2": inEach("4th Kyu", "四級", "四级", "四級"),
  "dan.3": inEach("3rd Kyu", "三級", "三级", "三級"),
  "dan.4": inEach("2nd Kyu", "二級", "二级", "二級"),
  "dan.5": inEach("1st Kyu", "一級", "一级", "一級"),
  "dan.6": inEach("Shodan", "初段", "初段", "初段"),
  "dan.7": inEach("2nd Dan", "二段", "二段", "二段"),
  "dan.8": inEach("3rd Dan", "三段", "三段", "三段"),
  "dan.9": inEach("4th Dan", "四段", "四段", "四段"),
  "dan.10": inEach("5th Dan", "五段", "五段", "五段"),
  "dan.11": inEach("6th Dan", "六段", "六段", "六段"),
  "dan.12": inEach("7th Dan", "七段", "七段", "七段"),
  "dan.13": inEach("8th Dan", "八段", "八段", "八段"),
  "dan.14": inEach("9th Dan", "九段", "九段", "九段"),
  "dan.15": inEach("10th Dan", "十段", "十段", "十段"),
  "dan.16": inEach("Kuroto", "玄人", "玄人", "玄人"),
  "dan.17": inEach("Meijin", "名人", "名人", "名人"),
  "dan.18": inEach("Chojin", "超人", "超人", "超人"),
  "dan.19": inEach("Tatsujin", "達人", "达人", "達人"),
  "crowns.silver": inEach("Clear", "銀", "通关", "通關"),
  "crowns.gold": inEach("Full Combo", "金", "全连段", "全連段"),
  "crowns.donderful": inEach("Donderful Combo", "ドンダフル", "全良", "全良"),
  "medal.heading": inEach("Don Medals", "どんメダル", "咚币", "咚幣"),
  "costume.tab.colours": inEach("Colours", "いろ", "颜色", "顏色"),
  "costume.tab.items": inEach("Costume", "きせかえ", "换装", "換裝"),
  "costume.part.colorFace": inEach("Face", "かお", "脸", "臉"),
  "costume.part.colorBody": inEach("Torso", "どう", "躯体", "軀體"),
  "costume.part.colorLimb": inEach("Limbs", "てあし", "四肢", "四肢"),
  "costume.part.costume1": inEach("Mascot", "きぐるみ", "人偶装", "人偶裝"),
  "costume.part.costume2": inEach("Head", "あたま", "头", "頭"),
  "costume.part.costume3": inEach("Body", "からだ", "身体", "身體"),
  "costume.part.costume4": inEach("Makeup", "メイク", "妆容", "妝容"),
  "costume.part.costume5": inEach("Mini Character", "ぷちキャラ", "小角色", "小角色"),
  "costume.remove": inEach("Remove", "はずす", "移除", "移除"),
  "genre.pops": inEach("POPS", "ポップス", "流行", "流行音樂"),
  "genre.anime": inEach("Anime", "アニメ", "动画", "動畫"),
  "genre.kids": inEach("Kids", "キッズ", "儿童", "兒童"),
  "genre.vocaloid": inEach("Vocaloid", "ボーカロイド", "VOCALOID™", "VOCALOID™"),
  "genre.game": inEach("Game Music", "ゲームミュージック", "游戏", "遊戲音樂"),
  "genre.namco": inEach("Namco Original", "ナムコオリジナル", "南梦宫原创", "南夢宮原創"),
  "genre.variety": inEach("Variety", "バラエティ", "综合", "綜藝"),
  "genre.classic": inEach("Classic", "クラシック", "古典", "古典"),
  "difficulty.easy": inEach("Easy", "かんたん", "简单", "簡單"),
  "difficulty.normal": inEach("Normal", "ふつう", "普通", "普通"),
  "difficulty.hard": inEach("Hard", "むずかしい", "困难", "困難"),
  "difficulty.oni": inEach("Extreme", "おに", "魔王", "魔王"),
  "difficulty.ura": inEach("Extreme (Ura)", "おに裏", "魔王(里)", "魔王(裏)"),
  "favorites.song.heading": inEach("Favourite song", "大好きな曲", "最爱歌曲", "最愛歌曲"),
};

const COSTUME = inEach(["costume"], ["きせかえ"], ["换装"], ["換裝"]);

/** Words each message must hold: game terms, Hiroba's quoted sentences, where it sends the user. */
const QUOTED: Readonly<Partial<Record<MessageKey, PerLanguage<readonly string[]>>>> = {
  "signIn.intro": inEach(["Donder Hiroba"], ["ドンだーひろば"], ["鼓众广场"], ["鼓眾廣場"]),
  "profile.myDonAlt": inEach(["My Don"], ["マイどん"], ["小咚"], ["小咚"]),
  "costume.openByLongPress": inEach(["My Don"], ["マイどん"], ["小咚"], ["小咚"]),
  "costume.preview.alt": inEach(
    ["My Don", "costume"],
    ["マイどん", "きせかえ"],
    ["小咚", "换装"],
    ["小咚", "換裝"],
  ),
  "costume.reading": COSTUME,
  "medal.none": inEach(["Don Medal"], ["どんメダル"], ["咚币"], ["咚幣"]),
  "medal.unrecognised": inEach(["Don Medal"], ["どんメダル"], ["咚币"], ["咚幣"]),
  "costume.kigurumiWarning": inEach(
    ["Mascot", "Head", "Body", "Makeup", "Mini Character"],
    ["きぐるみ", "あたま", "からだ", "メイク", "ぷちキャラ"],
    ["人偶装", "头", "身体", "妆容", "小角色"],
    ["人偶裝", "頭", "身體", "妝容", "小角色"],
  ),
  "name.siteWarning": inEveryLanguage([
    "※本名などの個人情報の入力は、おやめください ※Do not enter any personal information.",
  ]),
  "name.closed": inEveryLanguage(["今はドンだーネームは変更できないドン！"]),
};

/** Messages that keep Japanese in every language: Hiroba's own warning and the sentences quoted. */
const KEEPS_JAPANESE: readonly MessageKey[] = ["name.siteWarning", "name.closed"];

const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** What English may not hold: a Han character or a kana. */
const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

/** Global: use with `match` and `matchAll`, never `test`, whose lastIndex is stateful. */
const HAN = /\p{Script=Han}/gu;

/** Forms that are Simplified or Japanese only (zh-Hant has 雙打 and 粹, not 双打 and 粋). */
const NOT_TRADITIONAL =
  /[双粋称号换装级极达银铜连续读写显设网络应储变计页间头体妆脸颜让为这们个来时会说请编辑错误务启动关闭图帮载导览态据决备选择验证订阅广场过还进広実気読変続関対経戦楽歴圧売鉄点蔵]/u;

// Every Han character zh-Hant may use outside Hiroba's own sentences: a closed set a person has
// reviewed as Traditional. A new character fails the test below until it is reviewed and added.
const TRADITIONAL: ReadonlySet<string> = new Set(
  [
    "一七三上下不並中主之九也了二五人仍代以件任但位何作你使供保個停偶傳儲",
    "元先入內全八六共再冠出分列初到前包化十南卡即卸原取受只可合同名",
    "史否含和咚哪啟單器四回因圖在執報場外多夢天夾套妝字存完官定宮容密對小尚",
    "就尾展已帳幣度廣建式張後得從情愛應成或戲戴把拒括持按排接提換",
    "擇收改料新斷方於日是時暫暱曲更最會有期未本束板枚果查核格框桌極概",
    "機檢次歌止正此步歷段每比求決沒法消清為無片版獲玄王現用由留畫登白的目直看眾",
    "知確碼示移程稱空穿窗立符簡粉粹系級紫組結絕統經維網線編縮績繪置而肢能臉自至",
    "與良色萬藏處號虹行表被裝製要視覽角觸言計記設試該詳認語誤請護讀",
    "變資超跟身軀較載輯輸轉辨送這通連逾遊過達選還部重金銀銅錄錯長閉開間關限",
    "除隨雅面頁項預頭顏顯體鼓牌",
    "流音樂動兒童創綜藝古典普困難魔裏",
    "首解第",
    "增搜尋依文英羅馬類找放",
    "相刪將影響",
    "發稍布",
    "者類星其他太基依",
    "替順序鍵拿起向命",
    "譜疊點橫",
    "大歧及",
    "始問題",
    "管來源",
    "隊近等待失敗獨佔寫功秒我",
    "互",
    "營運",
    "它整理玩所繼續",
    "近打隱形反輔助往拉速",
    "幾鐘去",
    "數篩國區",
    "慢需",
    "允許瀏讓那電郵然們",
    "力手精節奏複候補才測量值算公",
    "檔案庫烈高平均",
    "好根據授權切",
    "加滿",
    "各況半住率低些差範圍擅夠",
    "故障",
    "恢復安",
    "觀配淺深",
    "着戶狀態地址剔效絡",
    "享生",
    "嗎",
    "爆兩頂另離",
    "當",
    "禮物贈掃神秘揭曉份描標準識",
    "樣",
    "道跳教學螢幕左邊右滑鈕箭做具都緣拖調給家返",
    "輕鬆純水常推薦",
    "修己演台灣韓西亞香港澳門坡洲蘭越印尼泰菲律賓柬埔寨汶萊斯緬甸北美象友雙參賽挑戰書規優",
    "今減",
    "榜跌某",
    "背景",
  ].join(""),
);

// 里 is reviewed only inside 斯里蘭卡: anywhere else it is the Simplified form of 裏.
const REVIEWED_WORDS = ["斯里蘭卡"];

const hanOf = (text: string): string[] => [...new Set(text.match(HAN) ?? [])];

const outsideTraditional = (text: string): string[] =>
  hanOf(REVIEWED_WORDS.reduce((rest, word) => rest.replaceAll(word, ""), text)).filter(
    (char) => !TRADITIONAL.has(char),
  );

/** A message in its catalog's own language, with Hiroba's quoted Japanese sentences taken out. */
function withoutHirobasSentences(key: MessageKey, locale: Locale, text: string): string {
  return KEEPS_JAPANESE.includes(key)
    ? (QUOTED[key]?.[locale] ?? []).reduce((rest, sentence) => rest.replace(sentence, ""), text)
    : text;
}

describe.each<Locale>(["en", "zh-Hans", "zh-Hant"])("the %s catalog's language", (locale) => {
  const t = (key: MessageKey) => CATALOGS[locale][key];
  const keys = Object.keys(en) as MessageKey[];

  test("is Japanese only where Hiroba's own words are", () => {
    const withKana = keys.filter((key) => KANA.test(t(key)));
    expect(withKana.sort()).toEqual([...KEEPS_JAPANESE].sort());
  });

  test("holds no Japanese beyond Hiroba's own sentences, and English no Chinese either", () => {
    const foreign = locale === "en" ? CJK : KANA;
    const stray = keys.filter((key) => foreign.test(withoutHirobasSentences(key, locale, t(key))));
    expect(stray).toEqual([]);
  });
});

describe("the zh-Hant catalog", () => {
  const t = (key: MessageKey) => CATALOGS["zh-Hant"][key];
  const keys = Object.keys(en) as MessageKey[];
  const ownWords = (key: MessageKey) => withoutHirobasSentences(key, "zh-Hant", t(key));

  test("uses the Han characters a person has reviewed as Traditional, all of them and no other", () => {
    const used = new Set(keys.flatMap((key) => hanOf(ownWords(key))));
    const unreviewed = keys.flatMap((key) => outsideTraditional(ownWords(key)));
    expect({
      unreviewed: keys.flatMap((key) =>
        outsideTraditional(ownWords(key)).map((char) => `${char} in ${key}`),
      ),
      toAddOnceReviewed: [...new Set(unreviewed)].join(""),
      toRemove: [...TRADITIONAL].filter((char) => !used.has(char)).join(""),
    }).toEqual({ unreviewed: [], toAddOnceReviewed: "", toRemove: "" });
  });

  test("has reviewed Han characters only, none of them known to be Simplified or Japanese only", () => {
    expect(hanOf([...TRADITIONAL].join("")).length).toBe(TRADITIONAL.size);
    expect([...TRADITIONAL].filter((char) => NOT_TRADITIONAL.test(char))).toEqual([]);
  });
});

describe("the language guards' own checks", () => {
  test.each<[text: string, outside: string[]]>([
    ["設定", []],
    ["设定", ["设"]],
    ["门設定", ["门"]],
    ["开設定", ["开"]],
    ["帐號", ["帐"]],
    ["広場", ["広"]],
    ["Settings 設定", []],
    ["Settings 设定 and 广場", ["设", "广"]],
    ["斯里蘭卡", []],
    ["在這里", ["里"]],
  ])("see in %p these Han characters no one reviewed as Traditional: %p", (text, outside) => {
    expect(outsideTraditional(text)).toEqual(outside);
  });

  test("take Hiroba's quoted sentences out of a message that quotes them, and nothing else", () => {
    const sentence = "今はドンだーネームは変更できないドン！";
    expect(withoutHirobasSentences("name.closed", "en", `Hiroba says: ${sentence}`)).toBe(
      "Hiroba says: ",
    );
    expect(withoutHirobasSentences("nav.settings", "en", sentence)).toBe(sentence);
  });

  test("still see the Chinese around a quoted sentence", () => {
    const text = "廣場表示：「今はドンだーネームは変更できないドン！」，开";
    expect(outsideTraditional(withoutHirobasSentences("name.closed", "zh-Hant", text))).toEqual([
      "开",
    ]);
  });
});

describe.each([...LOCALES])("the %s catalog", (locale) => {
  const t = (key: MessageKey) => CATALOGS[locale][key];
  const keys = Object.keys(en) as MessageKey[];

  test("words every key with text and English's parameters", () => {
    for (const key of keys) {
      const text = t(key);
      expect({ key, empty: text.trim() === "", params: paramsOf(text) }).toEqual({
        key,
        empty: false,
        params: paramsOf(en[key]),
      });
    }
  });

  test("writes what is one text in every language alike", () => {
    for (const key of SAME_EVERYWHERE) {
      expect({ key, text: t(key) }).toEqual({ key, text: en[key] });
    }
  });

  test("writes each game term as this language writes it", () => {
    for (const [key, terms] of Object.entries(AS_WRITTEN) as [MessageKey, PerLanguage<string>][]) {
      expect({ key, text: t(key) }).toEqual({ key, text: terms[locale] });
    }
  });

  test("holds the words of the game and of Hiroba that its messages name", () => {
    for (const [key, words] of Object.entries(QUOTED) as [
      MessageKey,
      PerLanguage<readonly string[]>,
    ][]) {
      for (const word of words[locale]) {
        expect({ key, word, holds: t(key).includes(word) }).toEqual({ key, word, holds: true });
      }
    }
  });
});
