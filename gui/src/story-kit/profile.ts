import { danLabelPng } from "../../scripts/mock-dan-label";
import type { CostumeSet, PictureView, ProfileView } from "../shared/session-port";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import { packData, packView } from "./pack";
import { pictureOf } from "./picture-of";

/** A dan's label as my page shows it: the pack's, else the stand-in's. */
export const danLabelView = (board: number): PictureView =>
  packView(`danLabel/${board}`) ?? pictureOf(danLabelPng(board));

/** A made-up costume: every value is one Hiroba could hold. */
export const STORY_SET: CostumeSet = {
  colorBody: 12,
  colorLimb: 12,
  colorFace: 5,
  costume1: 0,
  costume2: 21,
  costume3: 68,
  costume4: 37,
  costume5: 140,
};

/** A made-up player, as my page shows them. */
export const STORY_PROFILE: ProfileView = {
  nickname: "サンプルどん",
  title: "サンプルの称号",
  rename: "open",
  region: null,
  dan: { board: 10, picture: danLabelView(10) },
  crowns: { silver: 214, gold: 87, donderful: 9 },
  panel: { countLevel: 5, ranks: { 2: 41, 3: 37, 4: 52, 5: 66, 6: 29, 7: 12, 8: 3 } },
  medal: { name: "どんメダル2026秋", progress: { kind: "collecting", count: 12 } },
  favoriteSong: "夜明けのスケッチ",
  favoriteFolder: ["夜明けのスケッチ", "約束の向こう側"],
  fetchedAt: "2026-10-17T09:30:12.000Z",
};

/** What a made-up day at the arcade brought: charts that rose leave a lower crown or rank. */
export const STORY_CHANGE: TodaysChange = {
  crowns: { silver: -1, gold: 2, donderful: 1 },
  ranks: { 2: 0, 3: -1, 4: -2, 5: 1, 6: 3, 7: 0, 8: 1 },
  since: null,
};

/** The same, counted from a read some days before. */
export const STORY_CHANGE_SINCE: TodaysChange = {
  ...STORY_CHANGE,
  since: "2026-10-12T21:04:00.000Z",
};

const packProfile = packData("profile");

/** The player a whole page reads: the pack's, with the made-up dan, else the made-up one. */
export const PAGE_PROFILE: ProfileView =
  packProfile === null ? STORY_PROFILE : { ...packProfile, dan: STORY_PROFILE.dan };

/** That player's my page as an earlier read kept it on the device, with no どんメダル. */
export const KEPT_PAGE_PROFILE: ProfileView = {
  ...PAGE_PROFILE,
  medal: null,
  fetchedAt: "2026-11-19T05:30:00.000Z",
};
