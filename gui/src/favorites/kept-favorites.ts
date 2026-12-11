import { isGenre, isRecord, isSongNo, type ShownSong } from "@abth/core";

import { keptRead } from "../shared/reads/kept-read";
import { type FavoritesView, isFavoriteSongState, isFolderState } from "../shared/session-port";

function shownSongIn(value: unknown): ShownSong | null {
  if (!isRecord(value)) {
    return null;
  }

  const { songNo, title, genre } = value;
  return isSongNo(songNo) && typeof title === "string" && isGenre(genre)
    ? { songNo, title, genre }
    : null;
}

function shownSongsIn(value: unknown): ShownSong[] | null {
  if (!Array.isArray(value)) {
    return null;
  }

  const songs = value.map(shownSongIn);
  return songs.every((song): song is ShownSong => song !== null) ? songs : null;
}

function favoritesIn({ folder, song }: Record<string, unknown>): FavoritesView | null {
  if (!isRecord(folder) || !isRecord(song)) {
    return null;
  }

  const songs = shownSongsIn(folder.songs);
  const set = song.song === null ? null : shownSongIn(song.song);
  return isFolderState(folder.state) &&
    songs !== null &&
    isFavoriteSongState(song.state) &&
    (song.song === null || set !== null)
    ? { folder: { state: folder.state, songs }, song: { state: song.state, song: set } }
    : null;
}

/** The folder and the 大好きな曲 as last read, shown while they are read again after a launch. */
export const KEPT_FAVORITES = keptRead("abth.keptFavorites", 1, favoritesIn);
