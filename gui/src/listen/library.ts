import { MUSIC_FRAMES_PER_SECOND, type Peak } from "./sound";

export type CourseLevel = "easy" | "normal" | "hard" | "oni" | "ura";

export interface Course {
  readonly level: CourseLevel;
  readonly stars: number;
  /** When each note comes, in seconds from the start of the song's music. */
  readonly times: Float32Array;
  /** Each note's speed against the chart's usual one. */
  readonly speeds: Float32Array;
  /** 1 don, 2 ka, 3 big don, 4 big ka. */
  readonly kinds: Uint8Array;
}

export interface LibrarySong {
  readonly songNo: string;
  readonly title: string;
  readonly titleZh: string | null;
  readonly courses: readonly Course[];
  /** Whether its music can be recognised; without, only the drum hits tell it. */
  readonly music: boolean;
  /** Where in its music the song select's preview begins, in seconds. */
  readonly preview: number;
  /** Its music's length in seconds, or its last note's time where that is not known. */
  readonly seconds: number;
}

export interface Library {
  readonly songs: readonly LibrarySong[];
  readonly hashes: Uint32Array;
  /** Beside each hash: the song's place in the list, and the frame in it. */
  readonly places: Uint32Array;
}

export interface PackedSong {
  readonly no: string;
  readonly ja: string;
  readonly zh: string | null;
  readonly sec: number;
  readonly mus: boolean;
  readonly dem: number;
  readonly crs: readonly { readonly lv: CourseLevel; readonly st: number; readonly n: number }[];
}

export const FRAME_BITS = 13;
export const TIME_UNIT = 0.005;
export const SPEED_UNIT = 0.05;

/** `notes` holds every chart's notes one after another: all times, then speeds, then kinds. */
export function unpackLibrary(
  packed: readonly PackedSong[],
  notes: ArrayBuffer,
  music: ArrayBuffer,
): Library {
  const count = notes.byteLength / 4;
  const times = new Uint16Array(notes, 0, count);
  const speeds = new Uint8Array(notes, count * 2, count);
  const kinds = new Uint8Array(notes, count * 3, count);
  let at = 0;
  const songs = packed.map((song) => ({
    songNo: song.no,
    title: song.ja,
    titleZh: song.zh,
    music: song.mus,
    preview: song.dem,
    seconds: song.sec,
    courses: song.crs.map(({ lv, st, n }) => {
      const from = at;
      at += n;
      return {
        level: lv,
        stars: st,
        times: Float32Array.from(times.subarray(from, at), (time) => time * TIME_UNIT),
        speeds: Float32Array.from(speeds.subarray(from, at), (speed) => speed * SPEED_UNIT),
        kinds: kinds.subarray(from, at),
      };
    }),
  }));
  return { songs, ...unpackPairs(music) };
}

/** A song's strongest points, taken back out of its pairs. */
export function peaksOf({ hashes, places }: Library, song: number): readonly Peak[] {
  const found = new Set<number>();
  for (let i = 0; i < places.length; i++) {
    const place = places[i] as number;
    if (place >> FRAME_BITS === song) {
      found.add((place & ((1 << FRAME_BITS) - 1)) * 512 + ((hashes[i] as number) >> 14));
    }
  }
  return [...found].sort((a, b) => a - b).map((point) => [point >> 9, point & 511]);
}

/** Every song's strongest points for some seconds from where `from` says, counted from there. */
export function openings(
  { songs, hashes, places }: Library,
  from: (song: LibrarySong) => number,
  seconds: number,
): readonly (readonly Peak[])[] {
  const first = songs.map((song) => Math.round(from(song) * MUSIC_FRAMES_PER_SECOND));
  const length = Math.round(seconds * MUSIC_FRAMES_PER_SECOND);
  const found = songs.map(() => new Set<number>());
  for (let i = 0; i < places.length; i++) {
    const place = places[i] as number;
    const song = place >> FRAME_BITS;
    const frame = (place & ((1 << FRAME_BITS) - 1)) - (first[song] as number);
    if (frame >= 0 && frame < length) {
      (found[song] as Set<number>).add(frame * 512 + ((hashes[i] as number) >> 14));
    }
  }
  return found.map((points) =>
    [...points].sort((a, b) => a - b).map((point) => [point >> 9, point & 511] as const),
  );
}

const PLACE_ROOM = 2 ** 24;
const MOST_STEP = 255;

/** Pairs in the order of their hash: the places first, then how far each hash is from the last. */
export function packPairs(sorted: Float64Array): Uint8Array {
  const steps: number[] = [];
  let before = 0;
  const places = new Uint8Array(sorted.length * 3);
  sorted.forEach((pair, i) => {
    const hash = Math.floor(pair / PLACE_ROOM);
    const place = pair % PLACE_ROOM;
    places.set([place & 255, (place >> 8) & 255, place >> 16], i * 3);
    let step = hash - before;
    for (; step >= MOST_STEP; step -= MOST_STEP) {
      steps.push(MOST_STEP);
    }
    steps.push(step);
    before = hash;
  });
  const packed = new Uint8Array(4 + places.length + steps.length);
  new DataView(packed.buffer).setUint32(0, sorted.length, true);
  packed.set(places, 4);
  packed.set(steps, 4 + places.length);
  return packed;
}

function unpackPairs(music: ArrayBuffer): Pick<Library, "hashes" | "places"> {
  const count = new DataView(music).getUint32(0, true);
  const bytes = new Uint8Array(music, 4);
  const hashes = new Uint32Array(count);
  const places = new Uint32Array(count);
  let at = count * 3;
  let hash = 0;
  for (let i = 0; i < count; i++) {
    let step = bytes[at++] as number;
    for (; step === MOST_STEP; step = bytes[at++] as number) {
      hash += MOST_STEP;
    }
    hash += step;
    hashes[i] = hash;
    places[i] =
      (bytes[i * 3] as number) |
      ((bytes[i * 3 + 1] as number) << 8) |
      ((bytes[i * 3 + 2] as number) << 16);
  }
  return { hashes, places };
}
