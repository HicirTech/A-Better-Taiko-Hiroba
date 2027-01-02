export const SAMPLE_RATE = 11025;

/** The magnitudes' work space of one size of Fourier transform. */
export class Fourier {
  readonly re: Float64Array;
  readonly im: Float64Array;
  readonly #window: Float64Array;
  readonly #cos: Float64Array;
  readonly #sin: Float64Array;
  readonly #order: Uint16Array;

  constructor(readonly size: number) {
    const bits = Math.log2(size);
    this.re = new Float64Array(size);
    this.im = new Float64Array(size);
    this.#window = Float64Array.from(
      { length: size },
      (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size),
    );
    this.#cos = Float64Array.from({ length: size / 2 }, (_, i) =>
      Math.cos((2 * Math.PI * i) / size),
    );
    this.#sin = Float64Array.from(
      { length: size / 2 },
      (_, i) => -Math.sin((2 * Math.PI * i) / size),
    );
    this.#order = Uint16Array.from({ length: size }, (_, i) => {
      let reversed = 0;
      for (let bit = 0; bit < bits; bit++) {
        reversed |= ((i >> bit) & 1) << (bits - 1 - bit);
      }
      return reversed;
    });
  }

  /** The power of each frequency of `size` samples from `at`. */
  powers(samples: Float32Array, at: number, out: Float64Array): void {
    const { re, im, size } = this;
    for (let i = 0; i < size; i++) {
      re[this.#order[i] as number] = (samples[at + i] as number) * (this.#window[i] as number);
    }
    im.fill(0);
    for (let span = 2; span <= size; span <<= 1) {
      const half = span >> 1;
      const step = size / span;
      for (let block = 0; block < size; block += span) {
        for (let j = 0; j < half; j++) {
          const a = block + j;
          const b = a + half;
          const c = this.#cos[j * step] as number;
          const s = this.#sin[j * step] as number;
          const u = (re[b] as number) * c - (im[b] as number) * s;
          const v = (re[b] as number) * s + (im[b] as number) * c;
          re[b] = (re[a] as number) - u;
          im[b] = (im[a] as number) - v;
          re[a] = (re[a] as number) + u;
          im[a] = (im[a] as number) + v;
        }
      }
    }
    for (let i = 0; i < out.length; i++) {
      out[i] = (re[i] as number) ** 2 + (im[i] as number) ** 2;
    }
  }
}

export type Peak = readonly [frame: number, bin: number];

const MUSIC_SIZE = 1024;
export const MUSIC_HOP = 256;
export const MUSIC_FRAMES_PER_SECOND = SAMPLE_RATE / MUSIC_HOP;
const BINS = MUSIC_SIZE / 2;
const LOWEST_BIN = 12;
const HIGHEST_BIN = BINS - 8;
const QUIET = -8;

/** Finds the strongest points of the music as the samples come in. */
export class PeakFinder {
  readonly #fourier = new Fourier(MUSIC_SIZE);
  readonly #powers = new Float64Array(BINS);
  readonly #levels: Float32Array[];
  readonly #highest: Float32Array[];
  readonly #depth: number;
  #frames = 0;

  constructor(
    readonly framesAround: number,
    readonly binsAround: number,
  ) {
    this.#depth = 2 * framesAround + 1;
    this.#levels = Array.from({ length: this.#depth }, () => new Float32Array(BINS).fill(-99));
    this.#highest = Array.from({ length: this.#depth }, () => new Float32Array(BINS).fill(-99));
  }

  /** The levels of the frame read last. */
  get levels(): Float32Array {
    return this.#levels[(this.#frames - 1) % this.#depth] as Float32Array;
  }

  /** The frame whose samples start at `at`; gives the peaks of the frame now settled. */
  frame(samples: Float32Array, at: number, out: Peak[]): void {
    this.#fourier.powers(samples, at, this.#powers);
    const slot = this.#frames % this.#depth;
    const levels = this.#levels[slot] as Float32Array;
    const highest = this.#highest[slot] as Float32Array;
    for (let bin = 0; bin < BINS; bin++) {
      levels[bin] = Math.log((this.#powers[bin] as number) + 1e-9);
    }
    for (let bin = LOWEST_BIN; bin < HIGHEST_BIN; bin++) {
      let top = -99;
      const to = Math.min(BINS - 1, bin + this.binsAround);
      for (let near = Math.max(0, bin - this.binsAround); near <= to; near++) {
        top = Math.max(top, levels[near] as number);
      }
      highest[bin] = top;
    }
    this.#frames++;
    const settled = this.#frames - 1 - this.framesAround;
    if (settled < 0) {
      return;
    }
    const middle = this.#levels[settled % this.#depth] as Float32Array;
    for (let bin = LOWEST_BIN; bin < HIGHEST_BIN; bin++) {
      const level = middle[bin] as number;
      if (level >= QUIET && this.#highest.every((frame) => (frame[bin] as number) <= level)) {
        out.push([settled, bin]);
      }
    }
  }
}

const SHORTEST_OPENING = 3;
const FEWEST_POINTS = 25;

export interface Opened {
  readonly index: number;
  readonly score: number;
  readonly next: number;
  readonly start: number;
}

/** Finds which of many openings the music heard began with, and when, adding up as it comes in. */
export class OpeningFinder {
  readonly #length: number;
  readonly #frames: readonly Int32Array[];
  readonly #bins: readonly Int32Array[];
  readonly #sums: Float32Array;
  #heard = 0;

  constructor(openings: readonly (readonly Peak[])[], seconds: number) {
    this.#length = Math.round(seconds * MUSIC_FRAMES_PER_SECOND);
    this.#frames = openings.map((peaks) => Int32Array.from(peaks, ([frame]) => frame));
    this.#bins = openings.map((peaks) => Int32Array.from(peaks, ([, bin]) => bin));
    this.#sums = new Float32Array(openings.length * this.#length);
  }

  add(levels: Float32Array): void {
    const length = this.#length;
    const slot = this.#heard % length;
    for (let song = 0; song < this.#frames.length; song++) {
      const frames = this.#frames[song] as Int32Array;
      const bins = this.#bins[song] as Int32Array;
      const row = song * length;
      this.#sums[row + slot] = 0;
      for (let i = 0; i < frames.length; i++) {
        const begun = slot - (frames[i] as number);
        const at = row + (begun < 0 ? begun + length : begun);
        this.#sums[at] = (this.#sums[at] as number) + (levels[bins[i] as number] as number);
      }
    }
    this.#heard++;
  }

  /** The best opening begun since `earliest` seconds, and the next best one's score. */
  best(earliest: number): Opened | null {
    const length = this.#length;
    const newest = this.#heard - Math.round(SHORTEST_OPENING * MUSIC_FRAMES_PER_SECOND);
    const oldest = Math.max(
      0,
      this.#heard - length + 1,
      Math.ceil(earliest * MUSIC_FRAMES_PER_SECOND),
    );
    let [score, next, index, start] = [0, 0, -1, 0];
    this.#frames.forEach((frames, song) => {
      let [top, at, count] = [0, 0, 0];
      for (let begun = newest; begun >= oldest; begun--) {
        const age = this.#heard - 1 - begun;
        while (count < frames.length && (frames[count] as number) <= age) {
          count++;
        }
        if (count < FEWEST_POINTS) {
          continue;
        }
        const here = (this.#sums[song * length + (begun % length)] as number) / Math.sqrt(count);
        if (here > top) {
          [top, at] = [here, begun];
        }
      }
      if (top > score) {
        [next, score, index, start] = [score, top, song, at];
      } else if (top > next) {
        next = top;
      }
    });
    return index < 0 ? null : { index, score, next, start: start / MUSIC_FRAMES_PER_SECOND };
  }
}

const KEPT_FRAMES = Math.ceil(45 * MUSIC_FRAMES_PER_SECOND);
const BINS_BESIDE = 16;

/** The last while of the music, each frequency against those beside it, to look a song up in. */
export class RecentMusic {
  readonly #kept = new Float32Array(KEPT_FRAMES * BINS);
  readonly #sums = new Float64Array(BINS + 1);
  readonly #squares = new Float64Array(BINS + 1);
  #frames = 0;

  add(levels: Float32Array): void {
    const sums = this.#sums;
    const squares = this.#squares;
    for (let bin = 0; bin < BINS; bin++) {
      const level = levels[bin] as number;
      sums[bin + 1] = (sums[bin] as number) + level;
      squares[bin + 1] = (squares[bin] as number) + level * level;
    }
    const row = (this.#frames % KEPT_FRAMES) * BINS;
    for (let bin = 0; bin < BINS; bin++) {
      const from = Math.max(0, bin - BINS_BESIDE);
      const to = Math.min(BINS, bin + BINS_BESIDE + 1);
      const mean = ((sums[to] as number) - (sums[from] as number)) / (to - from);
      const square = ((squares[to] as number) - (squares[from] as number)) / (to - from);
      const spread = Math.sqrt(Math.max(0, square - mean * mean) + 0.05);
      const beside = ((levels[bin] as number) - mean) / spread;
      this.#kept[row + bin] = Math.max(-2, Math.min(3, beside));
    }
    this.#frames++;
  }

  /** The frame added last, each frequency against those beside it. */
  get latest(): Float32Array {
    const row = ((this.#frames - 1) % KEPT_FRAMES) * BINS;
    return this.#kept.subarray(row, row + BINS);
  }

  /** Where in the last seconds a sound learned beforehand fits best, as the time it began. */
  find(
    points: readonly (readonly [frame: number, bin: number, weight: number])[],
    seconds: number,
  ): { readonly score: number; readonly start: number } {
    const length = Math.max(...points.map(([frame]) => frame)) + 1;
    const size = Math.sqrt(points.reduce((sum, [, , weight]) => sum + weight * weight, 0));
    const newest = this.#frames - length;
    const oldest = Math.max(0, newest - Math.round(seconds * MUSIC_FRAMES_PER_SECOND));
    let [score, start] = [0, 0];
    for (let begun = oldest; begun <= newest; begun++) {
      let sum = 0;
      for (const [frame, bin, weight] of points) {
        sum += weight * (this.#kept[((begun + frame) % KEPT_FRAMES) * BINS + bin] as number);
      }
      if (sum / size > score) {
        [score, start] = [sum / size, begun];
      }
    }
    return { score, start: start / MUSIC_FRAMES_PER_SECOND };
  }

  /** How well a song's peaks stand out in what was heard, had it begun about `start` seconds. */
  agreement(
    peaks: readonly Peak[],
    start: number,
    seconds: number,
    reach = 2,
  ): { readonly score: number; readonly start: number } {
    const middle = Math.round(start * MUSIC_FRAMES_PER_SECOND);
    const oldest = Math.max(
      0,
      this.#frames - Math.min(KEPT_FRAMES, Math.round(seconds * MUSIC_FRAMES_PER_SECOND)),
    );
    let [best, place] = [0, 0];
    for (let shift = -reach; shift <= reach; shift++) {
      let [sum, count] = [0, 0];
      for (const [frame, bin] of peaks) {
        const at = middle + shift + frame;
        if (at >= this.#frames) {
          break;
        }
        if (at >= oldest) {
          sum += this.#kept[(at % KEPT_FRAMES) * BINS + bin] as number;
          count++;
        }
      }
      const score = count < 20 ? 0 : sum / Math.sqrt(count);
      if (score > best) {
        [best, place] = [score, shift];
      }
    }
    return { score: best, start: (middle + place) / MUSIC_FRAMES_PER_SECOND };
  }
}

const NEAREST = 2;
export const FARTHEST = 50;
const WIDEST = 60;

/** The hash of two peaks, or -1 when they do not make a pair. */
export function pairHash(first: Peak, second: Peak): number {
  const frames = second[0] - first[0];
  const bins = second[1] - first[1];
  return frames < NEAREST || frames > FARTHEST || Math.abs(bins) > WIDEST
    ? -1
    : (first[1] << 14) | ((bins + 64) << 6) | frames;
}

const HIT_SIZE = 256;
export const HIT_HOP = 110;
export const HIT_FRAMES_PER_SECOND = SAMPLE_RATE / HIT_HOP;
const BANDS = 16;

/** How suddenly the sound grows, moment by moment: a drum hit stands out. */
export class HitMeter {
  readonly #fourier = new Fourier(HIT_SIZE);
  readonly #powers = new Float64Array(HIT_SIZE / 2);
  #before = new Float64Array(BANDS);
  #now = new Float64Array(BANDS);

  frame(samples: Float32Array, at: number): number {
    this.#fourier.powers(samples, at, this.#powers);
    const now = this.#now.fill(0);
    for (let bin = 2; bin < HIT_SIZE / 2; bin++) {
      now[bin >> 3] = (now[bin >> 3] as number) + (this.#powers[bin] as number);
    }
    let growth = 0;
    for (let band = 0; band < BANDS; band++) {
      now[band] = Math.log((now[band] as number) + 1e-4);
      growth += Math.max(0, (now[band] as number) - (this.#before[band] as number));
    }
    this.#now = this.#before;
    this.#before = now;
    return growth;
  }
}
export { HIT_SIZE, MUSIC_SIZE };
