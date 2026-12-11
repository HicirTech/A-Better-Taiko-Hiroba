import { type Difficulty, isDifficulty, isSongNo } from "@abth/core";

import { isPage, type Page } from "../navigation/pages";
import { forgetSetting, keepJson, keptJson } from "../shared/kept-settings";
import type { DetailsPage, OpenedSong } from "../songs/use-song-details";

const KEY = "abth.openDetails";
const VERSION = 1;

/** The details left open, and the page they stood over. */
export interface KeptDetails {
  readonly from: Page;
  readonly opened: OpenedSong;
}

const isDetailsPage = (value: unknown): value is DetailsPage =>
  value === "song" || value === "scores";

const detailsIn = ({
  from,
  songNo,
  difficulty,
  tab,
}: Record<string, unknown>): KeptDetails | null => {
  const chart: Difficulty | null =
    typeof difficulty === "string" && isDifficulty(difficulty) ? difficulty : null;
  return isPage(from) &&
    isSongNo(songNo) &&
    (difficulty === null || chart !== null) &&
    isDetailsPage(tab)
    ? { from, opened: { songNo, difficulty: chart, page: tab } }
    : null;
};

/** The details the last launch left open; one of another shape is none. */
export function loadDetails(storage?: Storage): KeptDetails | null {
  return keptJson(KEY, VERSION, detailsIn, storage);
}

export function keepDetails(
  { from, opened: { songNo, difficulty, page } }: KeptDetails,
  storage?: Storage,
) {
  keepJson(KEY, VERSION, { from, songNo, difficulty, tab: page }, storage);
}

/** Closed, or the session ended: the next launch opens nothing. */
export function forgetDetails(storage?: Storage) {
  forgetSetting(KEY, storage);
}
