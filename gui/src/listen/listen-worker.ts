import { type LibrarySong, unpackLibrary } from "./library";
import { type Heard, Listener } from "./listener";
import { Resampler } from "./resampler";
import { SAMPLE_RATE } from "./sound";

export type ToWorker =
  | { readonly kind: "start"; readonly folder: string; readonly rate: number }
  | { readonly kind: "sound"; readonly samples: Float32Array }
  | { readonly kind: "again" }
  | { readonly kind: "interrupted" };
export interface FromWorker {
  readonly heard: Heard | null;
  /** The song played, and the names of the guesses, as the page knows no library. */
  readonly song: LibrarySong | null;
  readonly names: readonly string[];
  /** How long the slowest step of this second took. */
  readonly slowest: number;
}

const waiting: Float32Array[] = [];
let listener: Listener | null = null;
let resampler: Resampler | null = null;
let nameOf: (song: number) => string = String;
let songOf: (song: number) => LibrarySong | null = () => null;
let slowest = 0;

function hear(samples: Float32Array): void {
  if (listener === null || resampler === null) {
    waiting.push(samples);
    return;
  }
  const began = performance.now();
  const heard = listener.hear(resampler.next(samples));
  slowest = Math.max(slowest, performance.now() - began);
  if (heard !== null) {
    const guesses = [
      heard.drums,
      heard.music,
      heard.preview,
      heard.chosen === null ? null : { song: heard.chosen },
    ];
    postMessage({
      heard,
      song: heard.playing === null ? null : songOf(heard.playing.song),
      names: guesses.map((guess) => (guess === null ? "" : nameOf(guess.song))),
      slowest,
    } satisfies FromWorker);
    slowest = 0;
  }
}

addEventListener("message", async ({ data }: MessageEvent<ToWorker>) => {
  if (data.kind === "sound") {
    hear(data.samples);
  } else if (data.kind === "again") {
    listener?.again();
  } else if (data.kind === "interrupted") {
    listener?.interrupted();
  } else {
    resampler = new Resampler(data.rate, SAMPLE_RATE);
    const [songs, notes, music, decided] = await Promise.all([
      fetch(`${data.folder}songs.json`).then((answer) => answer.json()),
      fetch(`${data.folder}notes.bin`).then((answer) => answer.arrayBuffer()),
      fetch(`${data.folder}music.bin`).then((answer) => answer.arrayBuffer()),
      fetch(`${data.folder}decided.json`).then((answer) => answer.json()),
    ]);
    const library = unpackLibrary(songs, notes, music, decided);
    nameOf = (song) => library.songs[song]?.title ?? "";
    songOf = (song) => library.songs[song] ?? null;
    listener = new Listener(library);
    postMessage({ heard: null, song: null, names: [], slowest: 0 } satisfies FromWorker);
    for (const samples of waiting.splice(0)) {
      hear(samples);
    }
  }
});
