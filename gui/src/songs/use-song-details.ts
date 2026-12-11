import type { Difficulty } from "@abth/core";
import { useCallback, useState } from "react";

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
  readonly open: (songNo: string, difficulty: Difficulty | null, page: DetailsPage) => void;
  readonly close: () => void;
}

/** The song whose details stand over a page, looked up in `songs` as they are now. */
export function useSongDetails(songs: ReadonlyMap<string, ListedSong>): SongDetailsState {
  const [opened, setOpened] = useState<OpenedSong | null>(null);
  const open = useCallback(
    (songNo: string, difficulty: Difficulty | null, page: DetailsPage) =>
      setOpened({ songNo, difficulty, page }),
    [],
  );
  const close = useCallback(() => setOpened(null), []);
  return {
    opened,
    song: opened === null ? null : (songs.get(opened.songNo) ?? null),
    shown: opened !== null,
    open,
    close,
  };
}
