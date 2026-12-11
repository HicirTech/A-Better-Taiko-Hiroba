import type {
  ChineseNamesRead,
  CostumeEditorView,
  CostumeSet,
  CrownState,
  Difficulty,
  FavoriteSongEditorView,
  FavoriteSongState,
  FolderEditorView,
  FolderState,
  GameSettings,
  GameSettingsView,
  Genre,
  Level,
  MedalProgress,
  NameState,
  PickableSongs,
  PlayOptionCode,
  RatingSnapshot,
  RatingSystem,
  RecentPlay,
  RecentPlaysReading,
  RenameState,
  Result,
  ScoreChange,
  ScoreRank,
  ScoreRecord,
  ScoreSection,
  ShownSong,
  Song,
  SongCatalogueRead,
  SongDensityRead,
  TitleEditorView,
  TitleState,
  TitleTarget,
  WriteOutcome,
} from "@abth/core";
import type { PipelineView } from "../pipelines/pipeline-view";
import type { RatingDataRead } from "../rating-data/read-rating-data";
import type {
  ChartFileFailure,
  ChartPictureRead,
  SongCatalogueFailure,
} from "../song-catalogue/types";
import type { UpdateFeed, UpdateFeedFailure } from "../updates/update-feed";

export type {
  ChineseNamesRead,
  CostumeEditorView,
  CostumeSet,
  FavoriteSongEditorView,
  FavoriteSongState,
  FolderEditorView,
  FolderState,
  GameSettings,
  GameSettingsView,
  NameState,
  PickableSongs,
  RecentPlay,
  RecentPlaysReading,
  RenameState,
  ShownSong,
  SongCatalogueFailure,
  SongCatalogueRead,
  TitleEditorView,
  TitleState,
  TitleTarget,
  UpdateFeed,
  UpdateFeedFailure,
};

export type SignInOutcome =
  | { readonly kind: "signedIn" }
  | { readonly kind: "cancelled" }
  /** Landed, but no session cookie was there to take. */
  | { readonly kind: "noSession" }
  /** The platform could not open a sign-in view at all. */
  | { readonly kind: "unavailable" }
  /** The sign-in view was sent off the two sites it may open. Only the host crosses, never a path
   * or query: those carry the OAuth state. */
  | { readonly kind: "refused"; readonly host: string }
  /** A service known to refuse an embedded browser: the sign-in goes on in the system's browser. */
  | { readonly kind: "refuser"; readonly host: string };

/** A dan's board number as core numbers it: 1 (五級) to 15 (十段), then 16 to 19 for the four named
 * ranks, which my page's label has never shown. */
export type DanNumber =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19;

/** The dan my page's label names. `unreadable` carries codes a user can copy into a report;
 * `picture` is the label's own bytes, so it never disagrees with the name beside it. */
export type DanView =
  | { readonly board: DanNumber; readonly picture: PictureView | null }
  | { readonly unreadable: true; readonly code: string; readonly picture: PictureView | null };

/** What the interface shows of a profile: JSON-safe, with no taiko number or URL (the dan label's
 * carries the number), so only the dan read off it crosses, with the label's bytes. */
export interface ProfileView {
  readonly nickname: string;
  /** "" when the player wears no title, a normal state. */
  readonly title: string;
  /** Only decides what to show: the rename itself reads the page again before it sends anything. */
  readonly rename: RenameState;
  /** Null when the page gives none, or 未設定. */
  readonly region: string | null;
  /** Null when my page shows no label, a normal state: plenty of accounts hold no dan. */
  readonly dan: DanView | null;
  readonly crowns: { readonly silver: number; readonly gold: number; readonly donderful: number };
  /** Hiroba's overall panel: the number on its image, and the count in each score rank. */
  readonly panel: {
    readonly countLevel: number;
    readonly ranks: Readonly<Record<ScoreRank, number>>;
  };
  /** The どんメダル plate, or null when the page shows none, a normal state. An `unrecognised`
   * plate carries a code, never the page's text. */
  readonly medal: { readonly name: string; readonly progress: MedalProgress } | null;
  /** The 大好きな曲's title, or null when it is 未設定. */
  readonly favoriteSong: string | null;
  /** The お気に入り folder's titles in page order; empty is a normal state. */
  readonly favoriteFolder: readonly string[];
  /** ISO 8601, when the page was read. */
  readonly fetchedAt: string;
}

/** Codes, not sentences: each has exactly one `failure.*` key in @abth/i18n. */
export type ReadFailureKind =
  | "notSignedIn"
  | "loggedOut"
  | "cardSelectUnfinished"
  | "unreachable"
  | "timedOut"
  | "cancelled"
  | "siteError"
  | "unexpectedPage"
  /** Hiroba's daily maintenance: it was not asked to refresh. */
  | "maintenance"
  /** Hiroba did not refresh its copy of the player's data. */
  | "notRefreshed"
  /** The app's own call failed, before Hiroba's answer could be read. */
  | "callFailed";

export interface ReadFailure {
  readonly kind: ReadFailureKind;
  /** For `unexpectedPage` and `notRefreshed`: codes a user can copy into a report (path, status,
   * content type, size, parser verdict, selector, result). Never page text, a query or a cookie. */
  readonly detail?: string;
}

/** A walk of recent plays that failed, with the page it failed at once it had asked for one. */
export interface RecentPlaysFailure extends ReadFailure {
  readonly page?: number;
}

/** A chart's newest reading as the scores page shows it, by Hiroba's title and first genre. */
export interface ScoreView extends RecentPlay {
  readonly songNo: string;
  /** Every genre the score lists name the song in. */
  readonly genres: readonly Genre[];
  /** The Japan ranking's place, null where Hiroba shows none. */
  readonly ranking: number | null;
  readonly sections: readonly ScoreSection[];
  /** Its place in recent plays, 0 the newest; null when they no longer show it. */
  readonly recent: number | null;
  /** When its details were read. */
  readonly fetchedAt: string;
  /** What reads of scores changed in the chart, oldest first. */
  readonly changes: readonly ScoreChange[];
  /** Hiroba took the song off its lists: its scores stay as last read, and nothing reads it. */
  readonly removed: boolean;
}

/** The kept scores: each played chart with its details, and the charts a read has yet to detail. */
export interface ScoresView {
  readonly scores: readonly ScoreView[];
  readonly unread: number;
  /** The songs the lists named, by Hiroba's own titles: what a recent play is found by. */
  readonly songs: readonly Song[];
}

/** The hits of a chart's newest details. */
export type ChartHits = Pick<ScoreRecord, "highScore" | "good" | "ok" | "bad">;

/** A chart a score list names, played or not. */
export interface ListedChart {
  readonly songNo: string;
  readonly level: Level;
  readonly crown: CrownState;
  readonly scoreRank: ScoreRank | null;
  /** None where no details of it were ever read. */
  readonly hits: ChartHits | null;
  /** Hiroba took the song off its lists: the chart stays as last read, and nothing reads it. */
  readonly removed: boolean;
}

/** Every chart the lists name, the played ones of songs taken off them, and the songs listed. */
export interface ListedChartsView {
  readonly charts: readonly ListedChart[];
  readonly songs: readonly Song[];
}

/** A recent play's chart, as its row names it: read with its song though no list named it yet. */
export interface PlayedChart {
  readonly level: Level;
  readonly title: string;
  readonly genre: Genre | null;
}

/** A read of scores that ended, with how many charts' details it read: none when nothing was new. */
export interface ScoresRead extends ScoresView {
  readonly detailed: number;
}

/** Where a read of scores stopped: a page of recent plays, a genre's list, or a chart's details. */
export type ScoresStop =
  | { readonly kind: "recentPlays"; readonly page: number }
  | { readonly kind: "list"; readonly genre: Genre }
  | {
      readonly kind: "detail";
      readonly songNo: string;
      /** Hiroba's title, from the lists; null for a song they do not name. */
      readonly songTitle: string | null;
      readonly level: Level;
    };

export interface ScoresFailure extends ReadFailure {
  readonly at?: ScoresStop;
}

/** How far a read of scores has come: the walk's page, or the lists or charts read so far. */
export type ScoresProgress =
  | { readonly step: "recentPlays"; readonly page: number }
  | { readonly step: "lists" | "details"; readonly done: number; readonly total: number };

/** Why Hiroba's picture of a costume set did not come, as codes a user can copy into a report.
 * Never the picture's URL or query, never a cookie. */
export interface CostumePreviewFailure {
  readonly code: string;
}

/** A costume slot as Hiroba numbers it in a thumbnail's `type`: 1 is the きぐるみ, 5 the ぷちキャラ. */
export type CostumeSlot = 1 | 2 | 3 | 4 | 5;

/** One of the panel's three crowns, as `ProfileView.crowns` names them. */
export type CrownKind = keyof ProfileView["crowns"];

/** My page's crowns and score ranks as one read of it counted them. */
export type MyPageCounts = Pick<ProfileView, "crowns" | "panel" | "fetchedAt">;

/** One of Hiroba's pictures as the interface asks for it: what it shows, never where it is. The
 * platform builds the address itself, from a fixed path and checked numbers. */
export type PictureWant =
  | {
      readonly kind: "costumeItem";
      readonly slot: CostumeSlot;
      readonly id: number;
    }
  | { readonly kind: "titlePlate" }
  | { readonly kind: "scorePanel" }
  | { readonly kind: "medalPlate" }
  | { readonly kind: "myDon" }
  | { readonly kind: "rankIcon"; readonly rank: ScoreRank }
  | { readonly kind: "crownIcon"; readonly crown: CrownKind }
  | { readonly kind: "courseIcon"; readonly difficulty: Difficulty }
  | { readonly kind: "optionIcon"; readonly option: PlayOptionCode };

/** The pictures that are icons of the legends: shared art, the same for every account. */
export type IconWant = Extract<PictureWant, { readonly kind: "rankIcon" | "crownIcon" }>;
/** A chart's difficulty as Hiroba draws it: shared art, the same for every account. */
export type CourseIconWant = Extract<PictureWant, { readonly kind: "courseIcon" }>;

export type OptionIconWant = Extract<PictureWant, { readonly kind: "optionIcon" }>;

/** A picture for the interface: a `data:image/png` URL, which is no address, and the PNG's own
 * size, so its box can be sized before it is drawn. */
export interface PictureView {
  readonly src: string;
  readonly width: number;
  readonly height: number;
}

/** Why a picture did not come, as codes a user can copy into a report: `<kind>=<why>`, then what
 * came back. Never a host, a URL, a query or a cookie. */
export interface PictureFailure {
  readonly code: string;
  /** Read again: the picture kept, to show where Hiroba's did not come. */
  readonly kept?: PictureView;
}

/** The set each kind of write changes: all the state it is made against. */
export interface WriteSets {
  readonly costume: CostumeSet;
  readonly title: TitleState;
  readonly name: NameState;
  readonly folder: FolderState;
  readonly favoriteSong: FavoriteSongState;
  readonly gameSettings: GameSettings;
}

/** The kinds of write: the costume (きせかえ), the title (称号), the Donder name (ドンだーネーム), the
 * お気に入り folder, the 大好きな曲 and the game settings (その他設定・編集). */
export type WriteKind = keyof WriteSets;

/** A costume write as asked by the interface: the set it was made against, and the set wanted. */
export interface CostumeChange {
  readonly expected: CostumeSet;
  readonly target: CostumeSet;
}

/** A title write as the interface asks for it: the title worn as the title page showed it, and the
 * title wanted, by the id and name the page's list gave it. */
export interface TitleChange {
  readonly expected: TitleState;
  readonly target: TitleTarget;
}

/** A rename as the interface asks for it: the name as my page showed it, and the name wanted. */
export interface NameChange {
  readonly expected: NameState;
  readonly target: NameState;
}

/** The favourites as their two editors show them. */
export interface FavoritesView {
  readonly folder: FolderEditorView;
  readonly song: FavoriteSongEditorView;
}

/** A folder write as the interface asks for it: the folder as its editor showed it, and the songs
 * wanted, which fill the first slots in order and leave the rest empty. */
export interface FolderChange {
  readonly expected: FolderState;
  /** At most 30 song numbers, none twice. */
  readonly target: readonly string[];
  /** For the folder's history: the sets whose songs the two folders are, by name. */
  readonly names?: FolderNames;
}

/** The names of the sets whose songs, in their order, a folder write found and left; null for none. */
export interface FolderNames {
  readonly expected: string | null;
  readonly target: string | null;
}

/** A 大好きな曲 write: the song as its editor showed it, and the song wanted, or none. */
export interface FavoriteSongChange {
  readonly expected: FavoriteSongState;
  readonly target: FavoriteSongState;
}

/** A game settings write: every setting as the page showed it, and every setting wanted. */
export interface GameSettingsChange {
  readonly expected: GameSettings;
  readonly target: GameSettings;
}

/** How a write ended per the core's `runWrite`, or was refused by the platform before it began. */
export type WriteOutcomeView<S = CostumeSet> =
  | WriteOutcome<S>
  | { readonly kind: "notSignedIn" }
  /** An app fault, not Hiroba's answer: a post may have gone out, so the next read shows it. */
  | { readonly kind: "interrupted" }
  /** Asked while another write was queued or running: nothing sent, and never queued after it. */
  | { readonly kind: "busy" };

/** A costume set the player wore, with Hiroba's picture of it as a `data:image/png` URL when this
 * device kept one. */
export interface CostumeHistoryEntry {
  readonly set: CostumeSet;
  readonly picture: string | null;
}

/** A お気に入り folder the player had, its songs in slot order, and when this device kept it. */
export interface FolderHistoryEntry {
  readonly songs: readonly string[];
  /** In milliseconds since the epoch. */
  readonly keptAt: number;
  /** The set whose songs these were when kept, by the name it had then; null for none. */
  readonly setName: string | null;
}

export interface ReadProfileOptions {
  /** Whether the read renews the My Don portrait: every read but the session's first does unless
   * this says not, as for a read the window makes on its own after a title write. */
  readonly renewsPortrait: boolean;
}

/** Everything the interface asks of the platform and gets back: no cookie, URL, form token or
 * page text, but for the message Hiroba answers a write with, which is shown as plain text. */
export interface HirobaSessionPort {
  /** Whether this device holds a session from an earlier sign-in. Asks Hiroba nothing. */
  isSignedIn(): Promise<boolean>;
  signIn(): Promise<SignInOutcome>;
  /** Closes an open sign-in; its `signIn()` resolves as cancelled. Harmless when none is open. */
  cancelSignIn(): Promise<void>;
  /** My page, then its dan label if it shows one: one request, or two with a dan. Never retried. */
  readProfile(options?: ReadProfileOptions): Promise<Result<ProfileView, ReadFailure>>;
  /** My page as last read here, for the session held, its どんメダル null. Asks Hiroba nothing. */
  keptProfile(): Promise<ProfileView | null>;
  /** The counts my page's recent reads found for the player signed in, oldest first. Asks nothing. */
  myPageCounts(): Promise<readonly MyPageCounts[]>;
  /** Hiroba's own ↻: my page for a fresh token, then one post, alone. Never retried. */
  refreshHiroba(): Promise<Result<void, ReadFailure>>;
  /** Forgets the session on this device. Hiroba is not told. */
  signOut(): Promise<void>;
  /** The costume editor: one GET. Its form token stays with the platform. */
  openCostumeEditor(): Promise<Result<CostumeEditorView, ReadFailure>>;
  /** The title page: one GET, for the title worn and the titles the account owns. Its form token
   * stays with the platform. */
  openTitleEditor(): Promise<Result<TitleEditorView, ReadFailure>>;
  /** Hiroba's picture of `set`, as its editor shows one after every pick: one GET, never retried,
   * as a `data:image/png` URL. Changes nothing, allowed whenever signed in; the caller paces it. */
  previewCostume(set: CostumeSet): Promise<Result<string, CostumePreviewFailure>>;
  /** One of Hiroba's pictures as `want` names it: kept, or one pipelined GET, never retried; with
   * `again` the GET goes first. Refused unsent where no request may go. Rate is the caller's. */
  readPicture(want: PictureWant, again?: boolean): Promise<Result<PictureView, PictureFailure>>;
  /** One costume write: the editor, the pre-check, one save and the read-back. Never retried. */
  changeCostume(change: CostumeChange): Promise<WriteOutcomeView>;
  /** One title write: title page, pre-check, one save, then my page read back. Never retried. */
  changeTitle(change: TitleChange): Promise<WriteOutcomeView<TitleState>>;
  /** One rename, with no pre-check: my page, one save and my page read back. Never retried. */
  changeName(change: NameChange): Promise<WriteOutcomeView<NameState>>;
  /** The signed-in player's costume history, newest first. Asks Hiroba nothing. */
  costumeHistory(): Promise<readonly CostumeHistoryEntry[]>;
  /** The update feed: one GET that carries no session, in the pipeline for other sites. */
  readUpdateFeed(): Promise<Result<UpdateFeed, UpdateFeedFailure>>;
  /** The お気に入り folder's editor, then the 大好きな曲's: two GETs. Their form tokens stay with
   * the platform. */
  openFavorites(): Promise<Result<FavoritesView, ReadFailure>>;
  /** One folder write: its editor, a GET for each slot that changes, one save, then the folder read
   * back. Never retried. */
  changeFolder(change: FolderChange): Promise<WriteOutcomeView<FolderState>>;
  /** One 大好きな曲 write: its editor, one save, then the song read back. Never retried. */
  changeFavoriteSong(change: FavoriteSongChange): Promise<WriteOutcomeView<FavoriteSongState>>;
  /** The signed-in player's folders kept before, newest first. Asks Hiroba nothing. */
  folderHistory(): Promise<readonly FolderHistoryEntry[]>;
  /** The songs Hiroba's own 大好きな曲 picker offers: its editor, the handoff that opens the picker,
   * then a GET for each of the eight genres. Its form token stays with the platform. */
  readSongPicker(): Promise<Result<PickableSongs, ReadFailure>>;
  /** Hiroba's settings page: one GET. Its form token stays with the platform. */
  openGameSettings(): Promise<Result<GameSettingsView, ReadFailure>>;
  /** One settings write, no pre-check: the page, one save, the page read back. Never retried. */
  changeGameSettings(change: GameSettingsChange): Promise<WriteOutcomeView<GameSettings>>;
  /** The kept scores. Asks Hiroba nothing. */
  scores(): Promise<ScoresView>;
  /** Every chart the lists name, played or not. Asks Hiroba nothing. */
  listedCharts(): Promise<ListedChartsView>;
  /** Walks recent plays, takes the lists it needs, then details what is left. Never retried. */
  readScores(): Promise<Result<ScoresRead, ScoresFailure>>;
  /** As `readScores`, but takes every list, then every played chart again. Never retried. */
  readEveryScore(): Promise<Result<ScoresRead, ScoresFailure>>;
  /** Details a song's charts again, `played` among them, in the scores pipeline. Never retried. */
  readSongScores(
    songNo: string,
    played: PlayedChart | null,
  ): Promise<Result<ScoresRead, ScoresFailure>>;
  /** How far a read of scores has come, or null when none is running. */
  scoresProgress(): Promise<ScoresProgress | null>;
  /** taiko.wiki's songs, all or those changed since `since` (ms since 1970): one GET that carries
   * no session, in the pipeline for other sites. */
  readSongCatalogue(since: number | null): Promise<Result<SongCatalogueRead, SongCatalogueFailure>>;
  /** The Chinese wiki's official song names: one GET for each batch of 50 pages, carrying no
   * session, all in one group of the pipeline for other sites. */
  readChineseNames(): Promise<Result<ChineseNamesRead, SongCatalogueFailure>>;
  /** A rating system's data: one GET that carries no session, in the pipeline for other sites. */
  readRatingData(system: RatingSystem): Promise<Result<RatingDataRead, SongCatalogueFailure>>;
  /** A rating system's kept ratings for the player signed in, oldest first. */
  ratingHistory(system: RatingSystem): Promise<readonly RatingSnapshot[]>;
  /** Keeps a rating unless it says what the last kept says, and answers those kept. */
  keepRating(system: RatingSystem, snapshot: RatingSnapshot): Promise<readonly RatingSnapshot[]>;
  /** A picture of a chart's notes, from a chart host the song list links, kept on the device. */
  readChartPicture(
    url: string,
    read: ChartPictureRead,
  ): Promise<Result<PictureView, PictureFailure>>;
  /** ABTH CDN's drawing of a song's chart, read and kept as any chart picture is. */
  readCdnChart(
    songNo: string,
    difficulty: Difficulty,
    read: ChartPictureRead,
  ): Promise<Result<PictureView, PictureFailure>>;
  /** A song's note density from ABTH CDN, else its ESE chart, kept; `again` reads it anew. */
  readChartDensity(
    songNo: string,
    again: boolean,
  ): Promise<Result<SongDensityRead, ChartFileFailure>>;
  /** A song's ESE chart file as text, for the page to draw: one GET each time, never kept. */
  readChartTja(songNo: string): Promise<Result<string, ChartFileFailure>>;
  /** A chart the page drew from TJA and kept, or null when none is kept. Asks no site anything. */
  readDrawnChart(songNo: string, difficulty: Difficulty): Promise<PictureView | null>;
  /** Keeps a chart the page drew, as a PNG; one that cannot be kept is simply not kept. */
  keepDrawnChart(songNo: string, difficulty: Difficulty, png: Uint8Array): Promise<void>;
  /** What each pipeline runs and has waiting now, and its newest `history` groups that ended.
   * Asks no site anything. */
  readPipelines(history: number): Promise<PipelinesView>;
}

/** The pipelines as the pipelines page shows them: Hiroba's pictures apart from the rest. */
export interface PipelinesView {
  /** Hiroba's, but for its pictures. */
  readonly io: PipelineView;
  /** Hiroba's pictures: they run in Hiroba's pipeline, beside its other reads. */
  readonly pictures: PipelineView;
  /** Hiroba's play history, read in a pipeline of its own. */
  readonly history: PipelineView;
  /** Hiroba's score details, read in a pipeline of their own. */
  readonly scores: PipelineView;
  /** The other sites'. */
  readonly external: PipelineView;
}
