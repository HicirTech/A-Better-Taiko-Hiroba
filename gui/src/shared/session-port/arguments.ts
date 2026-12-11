import {
  DIFFICULTIES,
  GAME_SETTING_KEYS,
  type Genre,
  isDifficulty,
  isGameSettingValue,
  type Level,
  type RatingSystem,
  type ScoreRank,
} from "@abth/core";

import { KEPT_GROUPS } from "../pipelines/kept-groups";
import { isSetName } from "../sets/favorite-sets";
import { CHART_PICTURE_MAX_BYTES, type ChartPictureRead } from "../song-catalogue/types";

import type {
  CostumeSet,
  CrownKind,
  FavoriteSongState,
  FolderState,
  GameSettings,
  HirobaSessionPort,
  NameState,
  PictureWant,
  PlayedChart,
  TitleState,
  TitleTarget,
} from "./types";

/** Whether one verb's arguments, as they arrived from the interface, are ones it takes. */
export type ArgumentCheck = (args: readonly unknown[]) => boolean;

/** A verb that takes nothing takes nothing: an extra argument is refused, not ignored. */
const none: ArgumentCheck = (args) => args.length === 0;

const COSTUME_KEYS: readonly (keyof CostumeSet)[] = [
  "colorBody",
  "colorLimb",
  "colorFace",
  "costume1",
  "costume2",
  "costume3",
  "costume4",
  "costume5",
];
// The limits here sit far above any value seen, and are still limits.
const MAX_COSTUME_VALUE = 9999;

function hasExactly(value: unknown, keys: readonly string[]): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) {
    return false;
  }
  const own = Object.keys(value);
  return own.length === keys.length && keys.every((key) => own.includes(key));
}

export function isCostumeSet(value: unknown): value is CostumeSet {
  return (
    hasExactly(value, COSTUME_KEYS) &&
    COSTUME_KEYS.every((key) => {
      const one = value[key];
      return Number.isInteger(one) && (one as number) >= 0 && (one as number) <= MAX_COSTUME_VALUE;
    })
  );
}

const MAX_TITLE_LENGTH = 200;
const MAX_TITLE_ID = 9999;

/** Exactly `{ title }`; the empty string is a valid title and means none. */
export function isTitleState(value: unknown): value is TitleState {
  return (
    hasExactly(value, ["title"]) &&
    typeof value.title === "string" &&
    value.title.length <= MAX_TITLE_LENGTH
  );
}

/** The interface picks a title by id and name. */
export function isTitleTarget(value: unknown): value is TitleTarget {
  return (
    hasExactly(value, ["id", "title"]) &&
    isWhole(value.id, 1, MAX_TITLE_ID) &&
    typeof value.title === "string" &&
    value.title.length >= 1 &&
    value.title.length <= MAX_TITLE_LENGTH
  );
}

const MAX_NAME_LENGTH = 64;

/** Hiroba's form takes ten characters; the core refuses what the form it reads would not. A name
 * is never empty: my page does not read as one. */
export function isNameState(value: unknown): value is NameState {
  return (
    hasExactly(value, ["nickname"]) &&
    typeof value.nickname === "string" &&
    value.nickname.length >= 1 &&
    value.nickname.length <= MAX_NAME_LENGTH
  );
}

export const isWhole = (value: unknown, least: number, most: number): value is number =>
  Number.isInteger(value) && (value as number) >= least && (value as number) <= most;

// Core's FOLDER_SLOT_COUNT, repeated: this file imports no core value, so the preload stays small.
const FOLDER_SLOTS = 30;
const SONG_NO = /^\d{1,5}$/;

const isSongNo = (value: unknown): value is string =>
  typeof value === "string" && SONG_NO.test(value);

/** Exactly the folder's 30 slots, each a song number or null. */
export function isFolderState(value: unknown): value is FolderState {
  return (
    hasExactly(value, ["slots"]) &&
    Array.isArray(value.slots) &&
    value.slots.length === FOLDER_SLOTS &&
    value.slots.every((slot) => slot === null || isSongNo(slot))
  );
}

/** A song number or none, and its 裏 entry only where there is a song. */
export function isFavoriteSongState(value: unknown): value is FavoriteSongState {
  return (
    hasExactly(value, ["songNo", "ura"]) &&
    typeof value.ura === "boolean" &&
    (value.songNo === null ? !value.ura : isSongNo(value.songNo))
  );
}

/** The songs a folder write puts in order: at most 30, none twice. */
function isFolderNames(value: unknown): boolean {
  const isName = (name: unknown) => name === null || isSetName(name);
  return (
    hasExactly(value, ["expected", "target"]) && isName(value.expected) && isName(value.target)
  );
}

function isFolderTarget(value: unknown): value is readonly string[] {
  return (
    Array.isArray(value) &&
    value.length <= FOLDER_SLOTS &&
    value.every(isSongNo) &&
    new Set(value).size === value.length
  );
}

/** A want's kind, where the kind alone names the picture. */
type KindOnly<W> = W extends { readonly kind: infer K }
  ? [Exclude<keyof W, "kind">] extends [never]
    ? K
    : never
  : never;

// Records, so a picture, rank or crown the app gains is a type error here until it can be asked.
const KIND_ONLY_PICTURES: Readonly<Record<KindOnly<PictureWant>, true>> = {
  titlePlate: true,
  scorePanel: true,
  medalPlate: true,
  myDon: true,
};
const RANK_ICONS: Readonly<Record<ScoreRank, true>> = {
  2: true,
  3: true,
  4: true,
  5: true,
  6: true,
  7: true,
  8: true,
};
const CROWN_ICONS: Readonly<Record<CrownKind, true>> = {
  silver: true,
  gold: true,
  donderful: true,
};
const OPTION_CODE = /^a\d{1,2}$/;

/** A picture the interface may ask for, and nothing else: no URL, no source, no other key. はずす (0)
 * has no picture, so an item's id starts at 1. */
export function isPictureWant(value: unknown): value is PictureWant {
  if (hasExactly(value, ["kind"])) {
    return typeof value.kind === "string" && Object.hasOwn(KIND_ONLY_PICTURES, value.kind);
  }
  if (hasExactly(value, ["kind", "rank"])) {
    return (
      value.kind === "rankIcon" &&
      typeof value.rank === "number" &&
      Object.hasOwn(RANK_ICONS, value.rank)
    );
  }
  if (hasExactly(value, ["kind", "crown"])) {
    return (
      value.kind === "crownIcon" &&
      typeof value.crown === "string" &&
      Object.hasOwn(CROWN_ICONS, value.crown)
    );
  }
  if (hasExactly(value, ["kind", "difficulty"])) {
    return (
      value.kind === "courseIcon" &&
      typeof value.difficulty === "string" &&
      (DIFFICULTIES as readonly string[]).includes(value.difficulty)
    );
  }
  if (hasExactly(value, ["kind", "option"])) {
    return (
      value.kind === "optionIcon" &&
      typeof value.option === "string" &&
      OPTION_CODE.test(value.option)
    );
  }
  return (
    hasExactly(value, ["kind", "slot", "id"]) &&
    value.kind === "costumeItem" &&
    isWhole(value.slot, 1, 5) &&
    isWhole(value.id, 1, MAX_COSTUME_VALUE)
  );
}

const pictureWant: ArgumentCheck = (args) =>
  (args.length === 1 || (args.length === 2 && typeof args[1] === "boolean")) &&
  isPictureWant(args[0]);

const profileRead: ArgumentCheck = (args) =>
  args.length === 0 ||
  (args.length === 1 &&
    hasExactly(args[0], ["renewsPortrait"]) &&
    typeof args[0].renewsPortrait === "boolean");

const costumeChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  hasExactly(args[0], ["expected", "target"]) &&
  isCostumeSet(args[0].expected) &&
  isCostumeSet(args[0].target);

// previewCostume's set becomes the picture's query, so nothing but its numbers can reach it.
const costumeSet: ArgumentCheck = (args) => args.length === 1 && isCostumeSet(args[0]);

const titleChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  hasExactly(args[0], ["expected", "target"]) &&
  isTitleState(args[0].expected) &&
  isTitleTarget(args[0].target);

const nameChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  hasExactly(args[0], ["expected", "target"]) &&
  isNameState(args[0].expected) &&
  isNameState(args[0].target);

const folderChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  (hasExactly(args[0], ["expected", "target"]) ||
    (hasExactly(args[0], ["expected", "target", "names"]) && isFolderNames(args[0].names))) &&
  isFolderState(args[0].expected) &&
  isFolderTarget(args[0].target);

const favoriteSongChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  hasExactly(args[0], ["expected", "target"]) &&
  isFavoriteSongState(args[0].expected) &&
  isFavoriteSongState(args[0].target);

/** Every setting of the page and no other key, each a value in the shape the page's lists write. */
export function isGameSettings(value: unknown): value is GameSettings {
  return (
    hasExactly(value, GAME_SETTING_KEYS) &&
    GAME_SETTING_KEYS.every((key) => isGameSettingValue(value[key]))
  );
}

const gameSettingsChange: ArgumentCheck = (args) =>
  args.length === 1 &&
  hasExactly(args[0], ["expected", "target"]) &&
  isGameSettings(args[0].expected) &&
  isGameSettings(args[0].target);

const oneSongNo: ArgumentCheck = (args) => args.length === 1 && isSongNo(args[0]);

const LEVEL: Readonly<Record<Level, true>> = { 1: true, 2: true, 3: true, 4: true, 5: true };
const GENRE: Readonly<Record<Genre, true>> = {
  1: true,
  2: true,
  3: true,
  4: true,
  5: true,
  6: true,
  7: true,
  8: true,
};
const MAX_SONG_TITLE_LENGTH = 200;

function isPlayedChart(value: unknown): value is PlayedChart {
  return (
    hasExactly(value, ["level", "title", "genre"]) &&
    typeof value.level === "number" &&
    Object.hasOwn(LEVEL, value.level) &&
    typeof value.title === "string" &&
    value.title.length >= 1 &&
    value.title.length <= MAX_SONG_TITLE_LENGTH &&
    (value.genre === null || (typeof value.genre === "number" && Object.hasOwn(GENRE, value.genre)))
  );
}

// The level goes into a detail page's address; the title and genre only into the kept book.
const songScores: ArgumentCheck = (args) =>
  args.length === 2 && isSongNo(args[0]) && (args[1] === null || isPlayedChart(args[1]));

const songNoAndAgain: ArgumentCheck = (args) =>
  args.length === 2 && isSongNo(args[0]) && typeof args[1] === "boolean";

// `since` becomes the catalogue address's query, so only a whole number of milliseconds may.
const catalogueSince: ArgumentCheck = (args) =>
  args.length === 1 && (args[0] === null || isWhole(args[0], 0, Number.MAX_SAFE_INTEGER));

const MAX_URL_LENGTH = 2048;

function isWebAddress(text: string): boolean {
  try {
    const { protocol } = new URL(text);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

// How many ended groups of each pipeline the page asks for: none, up to all that are kept.
const historyLimit: ArgumentCheck = (args) =>
  args.length === 1 &&
  typeof args[0] === "number" &&
  Number.isSafeInteger(args[0]) &&
  args[0] >= 0 &&
  args[0] <= KEPT_GROUPS;

const RATING_SYSTEM: Readonly<Record<RatingSystem, true>> = { ourtaikoV1: true, ourtaikoV2: true };

const ratingSystem: ArgumentCheck = (args) =>
  args.length === 1 && typeof args[0] === "string" && Object.hasOwn(RATING_SYSTEM, args[0]);

const isSnapshot = (value: unknown): boolean => {
  const { at, figures, charts } = (value ?? {}) as Partial<Record<string, unknown>>;
  return typeof at === "string" && Array.isArray(figures) && Array.isArray(charts);
};

const ratingKept: ArgumentCheck = (args) =>
  args.length === 2 && ratingSystem(args.slice(0, 1)) && isSnapshot(args[1]);

const CHART_PICTURE_READ: Readonly<Record<ChartPictureRead, true>> = {
  kept: true,
  any: true,
  again: true,
};

// Any web address passes here; the platform reads only its chart hosts'.
const chartUrl: ArgumentCheck = (args) =>
  args.length === 2 &&
  typeof args[0] === "string" &&
  args[0].length <= MAX_URL_LENGTH &&
  isWebAddress(args[0]) &&
  typeof args[1] === "string" &&
  Object.hasOwn(CHART_PICTURE_READ, args[1]);

const isSongChart = (songNo: unknown, difficulty: unknown) =>
  isSongNo(songNo) && typeof difficulty === "string" && isDifficulty(difficulty);

const songChart: ArgumentCheck = (args) => args.length === 2 && isSongChart(args[0], args[1]);

// The song and difficulty go into ABTH CDN's address; it is read as any chart picture is.
const cdnChart: ArgumentCheck = (args) =>
  args.length === 3 &&
  isSongChart(args[0], args[1]) &&
  typeof args[2] === "string" &&
  Object.hasOwn(CHART_PICTURE_READ, args[2]);

// The bytes are the page's: the platform keeps only a PNG among them.
const drawnChart: ArgumentCheck = (args) =>
  args.length === 3 &&
  isSongChart(args[0], args[1]) &&
  args[2] instanceof Uint8Array &&
  args[2].byteLength <= CHART_PICTURE_MAX_BYTES;

/** What each verb accepts from the interface; anything the renderer sends is untrusted until it
 * passes here. A verb with no entry is a type error, so none reaches the port unchecked. */
export const PORT_ARGUMENTS = {
  isSignedIn: none,
  signIn: none,
  cancelSignIn: none,
  readProfile: profileRead,
  keptProfile: none,
  myPageCounts: none,
  refreshHiroba: none,
  signOut: none,
  openCostumeEditor: none,
  openTitleEditor: none,
  previewCostume: costumeSet,
  readPicture: pictureWant,
  changeCostume: costumeChange,
  changeTitle: titleChange,
  changeName: nameChange,
  costumeHistory: none,
  readUpdateFeed: none,
  openFavorites: none,
  changeFolder: folderChange,
  changeFavoriteSong: favoriteSongChange,
  folderHistory: none,
  readSongPicker: none,
  openGameSettings: none,
  changeGameSettings: gameSettingsChange,
  scores: none,
  listedCharts: none,
  readScores: none,
  readEveryScore: none,
  readSongScores: songScores,
  scoresProgress: none,
  readSongCatalogue: catalogueSince,
  readChineseNames: none,
  readRatingData: ratingSystem,
  ratingHistory: ratingSystem,
  keepRating: ratingKept,
  readChartPicture: chartUrl,
  readCdnChart: cdnChart,
  readChartDensity: songNoAndAgain,
  readChartTja: oneSongNo,
  readDrawnChart: songChart,
  keepDrawnChart: drawnChart,
  readPipelines: historyLimit,
} as const satisfies Record<keyof HirobaSessionPort, ArgumentCheck>;
