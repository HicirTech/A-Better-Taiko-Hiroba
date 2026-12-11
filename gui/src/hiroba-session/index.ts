// The Hiroba session as both shells see it. Nothing here holds or sees the session cookie.

export {
  createMemoryPictureStore,
  PICTURE_EPOCH,
  PICTURE_STORE_CAPS,
  type PictureKey,
  type PictureStore,
  type PictureStoreCaps,
  pictureKeyPath,
} from "../shared/picture-store";
export { changeCostume } from "./change-costume";
export { changeName } from "./change-name";
export { changeTitle } from "./change-title";
export { readCostumeHistory } from "./costume-history";
export {
  endpointsFromOverrides,
  HIROBA_ENDPOINTS,
  idpOrigin,
  loginPageUrl,
  myPageUrl,
  SESSION_COOKIE_NAME,
  systemBrowserEntryUrl,
} from "./endpoints";
export { readFolderHistory } from "./folder-history";
export {
  encodeForm,
  FORM_CONTENT_TYPE,
  POST_FOLLOWED_AS_GET,
  resolveRedirect,
} from "./form-post";
export {
  createHirobaServices,
  type HirobaServiceParts,
  type HirobaServices,
  type ServiceStores,
  type SiteAddresses,
} from "./hiroba-services";
export {
  KEPT_PROFILE_VERSION,
  type KeptProfile,
  type KeptProfileStore,
  keptProfileIn,
  keptProfileOf,
} from "./kept-profile";
export {
  type CostumeHistoryStore,
  type FolderHistoryStore,
  type HistoryStore,
  KEPT_COSTUME_HISTORY,
  KEPT_FOLDER_HISTORY,
  KEPT_MY_PAGE_COUNTS,
  KEPT_RATING_HISTORY,
  KEPT_RECENT_PLAYS,
  KEPT_SCORE_CHANGES,
  KEPT_SCORES,
  type KeptStore,
  type KeptThing,
  keptMemoryStore,
  type RatingHistoryStore,
  type RecentPlaysStore,
  type ScoreChangesStore,
  type ScoresStore,
} from "./kept-things";
export { LIVE_CHECKED_WRITES, type WritePlatform } from "./live-checked-writes";
export {
  createMyPageCounts,
  type MyPageCountsKept,
  readMyPageCounts,
  withMyPageCounts,
} from "./my-page-counts";
export { openCostumeEditor } from "./open-costume-editor";
export { openTitleEditor } from "./open-title-editor";
export { offeredOf, offerKey, type PictureReadState } from "./picture-requests";
export {
  type MedalPlateSource,
  type MyDonSource,
  type NoPictureSource,
  type PictureSources,
  pictureSourcesOf,
  type ScorePanelSource,
  type TitlePlateSource,
} from "./picture-sources";
export { previewCostume, previewUrl } from "./preview-costume";
export {
  keepHirobaEnded,
  type PortLogs,
  type PortPipelines,
  queuePort,
  viewOfPipelines,
  writeFailure,
} from "./queue-port";
export { createRatingHistory } from "./rating-history-store";
export {
  CAPACITOR_PICTURE_LIMITS,
  createPictureReader,
  DESKTOP_PICTURE_LIMITS,
  PICTURE_OPERATION,
  type PictureClock,
  type PictureLimits,
  type PictureReader,
} from "./read-picture";
export { type OwnProfileRead, readOwnProfile } from "./read-profile";
export type { RecentPlaysReader } from "./read-recent-plays";
export {
  createRecentPlaysReader,
  RECENT_PLAYS_PAGE_OPERATION,
  recentPlaysPath,
} from "./read-recent-plays";
export type { ScoresReader, ScoresReaderOptions } from "./read-scores";
export {
  createScoresReader,
  SCORE_DETAIL_OPERATION,
  SCORE_LIST_OPERATION,
} from "./read-scores";
export { createRecentPreviews } from "./recent-previews";
export { sessionEnded } from "./session-ended";
export {
  BUSY_OUTCOME,
  createSessionWrites,
  type SessionWrites,
  type SessionWritesOptions,
} from "./session-writes";
export { signInHost, signInStep } from "./sign-in-step";
export type { HirobaEndpoints, SignInStep, WriteOptions } from "./types";
