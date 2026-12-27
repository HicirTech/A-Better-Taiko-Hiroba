import {
  type CatalogueSong,
  DIFFICULTIES,
  type Difficulty,
  isRecord,
  isSongNo,
  type SongBpm,
  type SongDensityRead,
} from "@abth/core";
import {
  ABTH_CDN_URL,
  cdnChartPath,
  cdnDensityPath,
} from "../../gui/src/shared/song-catalogue/abth-cdn";
import { keptDensities } from "../../gui/src/shared/song-catalogue/read-chart-density";

/** Set as the site is built: the list's branch under test, or the published one. */
declare const SONG_LIST_URL: string;
const LIST_VERSION = 1;

interface ListedChart {
  readonly maxCombo: number | null;
  readonly playTime: number | null;
  readonly branched: boolean | null;
  /** The site ABTH CDN borrows the picture from, for a chart it cannot draw. */
  readonly pictureFrom?: string;
}

/** A song of ABTH CDN's list, in the shape the app's own search takes. */
export interface SiteSong extends Omit<CatalogueSong, "charts"> {
  readonly facts: Readonly<Record<Difficulty, ListedChart | null>>;
  readonly charts: CatalogueSong["charts"];
  readonly left: boolean;
}

const NO_CHARTS: CatalogueSong["charts"] = {
  easy: null,
  normal: null,
  hard: null,
  oni: null,
  ura: null,
};

const isPlayable = ({ levels }: Pick<CatalogueSong, "levels">): boolean =>
  DIFFICULTIES.some((difficulty) => levels[difficulty] !== null);

type PublishedSong = Omit<SiteSong, "facts" | "charts"> & { readonly charts: SiteSong["facts"] };

async function fetchSongList(): Promise<readonly SiteSong[]> {
  const answer = await fetch(SONG_LIST_URL);
  const list: unknown = answer.ok ? await answer.json() : null;
  if (!isRecord(list) || list.version !== LIST_VERSION || !Array.isArray(list.songs)) {
    throw new Error(`the song list answered ${answer.status}`);
  }
  return (list.songs as readonly PublishedSong[])
    .filter((song) => isSongNo(song.songNo) && isPlayable(song))
    .map(({ charts, ...song }) => ({ ...song, facts: charts, charts: NO_CHARTS }));
}

let songList: Promise<readonly SiteSong[]> | null = null;

/** ABTH CDN's songs, read once a page; a read that fails is tried afresh when next asked. */
export function readSongList(): Promise<readonly SiteSong[]> {
  songList ??= fetchSongList().catch((failure: unknown) => {
    songList = null;
    throw failure;
  });
  return songList;
}

export async function readDensities(songNo: string): Promise<SongDensityRead | null> {
  const answer = await fetch(`${ABTH_CDN_URL}${cdnDensityPath(songNo)}`);
  return answer.ok ? keptDensities(new Uint8Array(await answer.arrayBuffer())) : null;
}

export const chartPicture = (songNo: string, difficulty: Difficulty): string =>
  `${ABTH_CDN_URL}${cdnChartPath(songNo, difficulty)}`;

/** Whether ABTH CDN says it has no such picture; false when it could not be asked, or was busy. */
export const isPictureAbsent = (picture: string): Promise<boolean> =>
  fetch(picture, { method: "HEAD" }).then(
    ({ status }) => status === 404,
    () => false,
  );

const tidy = (tempo: number): string => String(Math.round(tempo * 10) / 10);

/** "154", "120–240", or "≈168" for a tempo that wobbles, to a tenth. */
export function tempoText({ min, max, wobbles }: SongBpm): string {
  const range = tidy(min) === tidy(max) ? tidy(min) : `${tidy(min)}–${tidy(max)}`;
  return wobbles ? `≈${range}` : range;
}
