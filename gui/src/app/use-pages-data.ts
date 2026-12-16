import { useCallback, useEffect, useState } from "react";

import { useFavorites } from "../favorites/use-favorites";
import { usePickableSongs } from "../favorites/use-pickable-songs";
import { useGameSettings } from "../game-settings/use-game-settings";
import { useListedCharts } from "../know-yourself/use-listed-charts";
import { useCostumeEditor } from "../my-page/use-costume-editor";
import { useMyPageCounts } from "../my-page/use-my-page-counts";
import { useNameEditor } from "../name-title/use-name-editor";
import { useTitleEditor } from "../name-title/use-title-editor";
import type { Page } from "../navigation/pages";
import type { DeviceChoices, PageData } from "../pages/page";
import { PAGE_REGISTRY } from "../pages/registry";
import type { PictureLane } from "../pictures/picture-lane";
import { useRatingData } from "../rating";
import { useScoresLook } from "../scores/use-scores-look";
import { useScores } from "../shared/scores/use-scores";
import type { HirobaSessionPort } from "../shared/session-port";
import { useFavoriteSets } from "../shared/sets/use-favorite-sets";
import { useSongCatalogue } from "../shared/song-catalogue/use-song-catalogue";
import { todaysChangeOf } from "../shared/todays-change/todays-change";
import { whenIdle } from "../shared/when-idle";
import { useKeptSearches } from "../song-search/use-kept-searches";
import { useKeptDetails } from "./use-kept-details";
import type { Session } from "./use-session";

/** The data the pages draw from, as the window holds it. */
export type PagesData = Pick<
  PageData,
  | "writing"
  | "scores"
  | "scoresLook"
  | "listed"
  | "ratingData"
  | "catalogue"
  | "pickable"
  | "editor"
  | "titleEditor"
  | "nameEditor"
  | "favorites"
  | "gameSettings"
  | "keptSets"
  | "keptSearches"
  | "todaysChange"
  | "wantSongs"
  | "detailsKeeping"
  | "songSearchOpen"
  | "onSongSearchOpen"
>;

/** Every kind of data the pages show: held across pages, dropped as the session ends. */
export function usePagesData({
  port,
  lane,
  page,
  session,
  choices,
}: {
  readonly port: HirobaSessionPort;
  readonly lane: PictureLane;
  readonly page: Page;
  readonly session: Session;
  /** Settings' choices the data is read and shown by. */
  readonly choices: Pick<
    DeviceChoices,
    "shownDifficulty" | "startingSort" | "startingRating" | "todaysChangeShown" | "dayStart"
  >;
}): PagesData {
  const { screen, sessionGone, noSession } = session;
  const { shownDifficulty, startingSort, startingRating, todaysChangeShown, dayStart } = choices;
  const detailsKeeping = useKeptDetails({ page, noSession });
  const profileShown = screen.name === "profile";
  const pickable = usePickableSongs(port, sessionGone);
  const { forget: forgetPickable } = pickable;
  const scores = useScores(port, sessionGone);
  const { bring: bringScores, forget: forgetScores } = scores;
  const scoresLook = useScoresLook(shownDifficulty, startingSort);
  const listed = useListedCharts(port, scores.view);
  const ratingData = useRatingData(port, startingRating, scores);
  // The editors live here so what they read from Hiroba is kept across pages; their edits are not.
  // The costume's preview is read while its page shows it.
  const editor = useCostumeEditor({
    port,
    lane,
    shown: page === "costume" && profileShown,
    onSessionGone: sessionGone,
  });
  const { forget: forgetEditor } = editor;
  const wornProfile = screen.name === "profile" ? screen.profile : null;
  const titleEditor = useTitleEditor({
    port,
    lane,
    profile: wornProfile,
    onSessionGone: sessionGone,
    onTitle: session.titleRead,
    onMoved: session.readBehindThePage,
  });
  const { forget: forgetTitleEditor } = titleEditor;
  const nameEditor = useNameEditor({
    port,
    lane,
    profile: wornProfile,
    onSessionGone: sessionGone,
    onNickname: session.nameRead,
  });
  const { forget: forgetNameEditor } = nameEditor;
  const myPageCounts = useMyPageCounts(port, wornProfile);
  // Against the clock as the page is drawn: a day may have begun since my page was read.
  const todaysChange =
    wornProfile !== null && todaysChangeShown === "shown"
      ? todaysChangeOf(wornProfile, myPageCounts, new Date(), dayStart)
      : null;
  const favorites = useFavorites({ port, lane, onSessionGone: sessionGone });
  const keptSets = useFavoriteSets();
  const keptSearches = useKeptSearches();
  const { forget: forgetFavorites } = favorites;
  const gameSettings = useGameSettings({ port, lane, onSessionGone: sessionGone });
  const { forget: forgetGameSettings } = gameSettings;
  // Read once a page that shows it, the song search or a scan opens, and kept from then on.
  const [songsWanted, setSongsWanted] = useState(false);
  const wantSongs = useCallback(() => setSongsWanted(true), []);
  const [songSearchOpen, onSongSearchOpen] = useState(false);
  const catalogue = useSongCatalogue(
    port,
    (profileShown && PAGE_REGISTRY[page].needsSongs) || songsWanted,
  );
  const writing =
    editor.writing ||
    titleEditor.writing ||
    nameEditor.writing ||
    favorites.writing ||
    gameSettings.writing;

  // Another player may sign in next: keep nothing of the last session's editors.
  useEffect(() => {
    if (noSession) {
      forgetEditor();
      forgetTitleEditor();
      forgetNameEditor();
      forgetFavorites();
      forgetGameSettings();
      forgetPickable();
      forgetScores();
    }
  }, [
    noSession,
    forgetEditor,
    forgetTitleEditor,
    forgetNameEditor,
    forgetFavorites,
    forgetGameSettings,
    forgetPickable,
    forgetScores,
  ]);
  // What the device keeps comes in while the window is idle, so no page waits for it later.
  useEffect(() => {
    if (!profileShown) {
      return;
    }
    return whenIdle(bringScores);
  }, [profileShown, bringScores]);

  return {
    writing,
    scores,
    scoresLook,
    listed,
    ratingData,
    catalogue,
    pickable,
    editor,
    titleEditor,
    nameEditor,
    favorites,
    gameSettings,
    keptSets,
    keptSearches,
    todaysChange,
    wantSongs,
    detailsKeeping,
    songSearchOpen,
    onSongSearchOpen,
  };
}
