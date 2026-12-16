import type { Difficulty } from "@abth/core";
import { useCallback, useEffect, useState } from "react";

import type { ListedSong } from "../shared/song-catalogue/use-song-catalogue";

/** A song's details' two pages, in their order: the song, then the player's scores on it. */
export type DetailsPage = "song" | "scores";

/** A song as a page opens its details. */
export interface OpenedSong {
  readonly songNo: string;
  /** The chart they open on, where one was asked for. */
  readonly difficulty: Difficulty | null;
  readonly page: DetailsPage;
}

/** The song a page's details stand open on, opened and closed by its number. */
export interface SongDetailsState {
  /** None while shut. */
  readonly opened: OpenedSong | null;
  /** The song list's entry for it: none while shut, or once the list does not hold the song. */
  readonly song: ListedSong | null;
  /** Opened and not closed yet, whatever the list holds. */
  readonly shown: boolean;
  /** Details kept from the last launch wait for the song list and the kept scores. */
  readonly waiting: boolean;
  readonly open: (songNo: string, difficulty: Difficulty | null, page: DetailsPage) => void;
  readonly close: () => void;
  /** Tells the device the chart and page the details are on now. */
  readonly keep: (now: OpenedSong) => void;
}

/** What the device keeps of the details that stand open, so a new launch can open them again. */
export interface DetailsKeeping {
  /** What stood open when the app was left, for the page it stood over; none once taken. */
  readonly left: OpenedSong | null;
  /** Told what stands open now, the chart and page it is on; none once it is shut. */
  readonly onChange: (opened: OpenedSong | null) => void;
}

/** The song whose details stand over a page, looked up in `songs` as they are now. */
export function useSongDetails(
  songs: ReadonlyMap<string, ListedSong>,
  keeping?: DetailsKeeping,
  list: "loading" | "ready" | "failed" = "ready",
  /** Whether the device's kept scores are in: not yet, for a page drawn before they are. */
  scoresIn = true,
): SongDetailsState {
  const [opened, setOpened] = useState<OpenedSong | null>(null);
  // What the last launch left open waits for the list, and for the scores, which its charts and
  // marks come from too; a song the list lacks opens nothing.
  const [waiting, setWaiting] = useState(keeping?.left ?? null);
  const onChange = keeping?.onChange;
  useEffect(() => {
    if (waiting === null || list === "loading" || !scoresIn) {
      return;
    }
    setWaiting(null);
    if (songs.has(waiting.songNo)) {
      setOpened(waiting);
    } else {
      onChange?.(null);
    }
  }, [waiting, list, scoresIn, songs, onChange]);
  const open = useCallback((songNo: string, difficulty: Difficulty | null, page: DetailsPage) => {
    setWaiting(null);
    setOpened({ songNo, difficulty, page });
  }, []);
  const close = useCallback(() => {
    setOpened(null);
    onChange?.(null);
  }, [onChange]);
  const keep = useCallback((now: OpenedSong) => onChange?.(now), [onChange]);
  return {
    opened,
    song: opened === null ? null : (songs.get(opened.songNo) ?? null),
    shown: opened !== null,
    waiting: waiting !== null,
    open,
    close,
    keep,
  };
}
