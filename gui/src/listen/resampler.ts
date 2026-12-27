const REACH = 24;
const STEPS = 64;

/** Brings sound down to a lower rate, chunk after chunk, with what the lower rate cannot hold cut. */
export class Resampler {
  readonly #ratio: number;
  readonly #kernel: Float32Array;
  #kept = new Float32Array(0);
  #at = REACH;

  constructor(from: number, to: number) {
    this.#ratio = from / to;
    const cut = (0.92 * to) / from;
    this.#kernel = Float32Array.from({ length: 2 * REACH * STEPS + 1 }, (_, i) => {
      const x = i / STEPS - REACH;
      const sinc = x === 0 ? 1 : Math.sin(Math.PI * cut * x) / (Math.PI * cut * x);
      return cut * sinc * (0.5 + 0.5 * Math.cos((Math.PI * x) / REACH));
    });
  }

  next(samples: Float32Array): Float32Array {
    const all = new Float32Array(this.#kept.length + samples.length);
    all.set(this.#kept);
    all.set(samples, this.#kept.length);
    const out: number[] = [];
    for (; this.#at + REACH < all.length; this.#at += this.#ratio) {
      const first = Math.ceil(this.#at - REACH);
      let sum = 0;
      for (let i = first; i <= this.#at + REACH; i++) {
        const place = Math.round((i - this.#at + REACH) * STEPS);
        sum += (all[i] ?? 0) * (this.#kernel[place] ?? 0);
      }
      out.push(sum);
    }
    const from = Math.max(0, Math.floor(this.#at) - REACH);
    this.#kept = all.slice(from);
    this.#at -= from;
    return Float32Array.from(out);
  }
}
