import { FARTHEST, MUSIC_FRAMES_PER_SECOND, type Peak, pairHash } from "./sound";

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

/** The sound with which the cabinet takes a choice: what stands out in it, and how long until the music. */
export interface Decided {
  readonly lead: number;
  readonly points: readonly (readonly [frame: number, bin: number, weight: number])[];
}

export interface Library {
  readonly decided: Decided;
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
  decided: Decided,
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
  return { songs, decided, ...pairsOf(music) };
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

const PAIRS_EACH = 5;
const HASHES = 1 << 23;

/** Each song's count of peaks, then every song's peaks as their frame and bin. */
export function packPeaks(songs: readonly (readonly Peak[])[]): Uint8Array {
  const count = songs.reduce((sum, peaks) => sum + peaks.length, 0);
  const packed = new Uint8Array(4 + songs.length * 4 + count * 3);
  const view = new DataView(packed.buffer);
  view.setUint32(0, songs.length, true);
  let at = 4 + songs.length * 4;
  songs.forEach((peaks, song) => {
    view.setUint32(4 + song * 4, peaks.length, true);
    for (const [frame, bin] of peaks) {
      view.setUint16(at, (frame << 3) | (bin >> 6), true);
      packed[at + 2] = bin & 63;
      at += 3;
    }
  });
  return packed;
}

/** The pairs of every song's peaks, in the order of their hash. */
function pairsOf(packed: ArrayBuffer): Pick<Library, "hashes" | "places"> {
  const view = new DataView(packed);
  const songs = view.getUint32(0, true);
  const from = 4 + songs * 4;
  const most = ((packed.byteLength - from) / 3) * PAIRS_EACH;
  const loose = { hashes: new Uint32Array(most), places: new Uint32Array(most) };
  const starts = new Uint32Array(HASHES + 1);
  let count = 0;
  let at = from;
  for (let song = 0; song < songs; song++) {
    const length = view.getUint32(4 + song * 4, true);
    const peaks: Peak[] = [];
    for (let i = 0; i < length; i++, at += 3) {
      const high = view.getUint16(at, true);
      peaks.push([high >> 3, ((high & 7) << 6) | view.getUint8(at + 2)]);
    }
    peaks.forEach((first, i) => {
      for (let j = i + 1, made = 0; j < peaks.length && made < PAIRS_EACH; j++) {
        const second = peaks[j] as Peak;
        if (second[0] - first[0] > FARTHEST) {
          break;
        }
        const hash = pairHash(first, second);
        if (hash >= 0) {
          loose.hashes[count] = hash;
          loose.places[count] = (song << FRAME_BITS) | first[0];
          starts[hash + 1] = (starts[hash + 1] as number) + 1;
          count++;
          made++;
        }
      }
    });
  }
  for (let hash = 0; hash < HASHES; hash++) {
    starts[hash + 1] = (starts[hash + 1] as number) + (starts[hash] as number);
  }
  const hashes = new Uint32Array(count);
  const places = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const hash = loose.hashes[i] as number;
    const slot = starts[hash] as number;
    starts[hash] = slot + 1;
    hashes[slot] = hash;
    places[slot] = loose.places[i] as number;
  }
  return { hashes, places };
}
