/** Plays a recording (16-bit mono at 11025 Hz) to the listener and prints what it makes of it. */
import { readFileSync } from "node:fs";

import { unpackLibrary } from "../../src/listen/library";
import { Listener } from "../../src/listen/listener";
import { SAMPLE_RATE } from "../../src/listen/sound";

const [folder, recording, from = "0", to = "1e9", cut, into] = process.argv.slice(2) as string[];
const file = (name: string) => {
  const b = readFileSync(`${folder}/${name}`);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length) as ArrayBuffer;
};
const library = unpackLibrary(
  JSON.parse(readFileSync(`${folder}/songs.json`, "utf8")),
  file("notes.bin"),
  file("music.bin"),
  JSON.parse(readFileSync(`${folder}/decided.json`, "utf8")),
);
const bytes = readFileSync(recording as string);
let samples = Float32Array.from(
  new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1),
  (v) => v / 32768,
).subarray(Number(from) * SAMPLE_RATE, Number(to) * SAMPLE_RATE);
// Leaves the recording at `cut` for the part that starts at `into`, as a play that stops early.
if (cut !== undefined) {
  const joined = new Float32Array(samples.length);
  const [a, b] = [Number(cut) * SAMPLE_RATE, Number(into) * SAMPLE_RATE];
  joined.set(samples.subarray(0, a));
  joined.set(samples.subarray(b, Math.min(samples.length, b + samples.length - a)), a);
  samples = joined;
}
const listener = new Listener(library);
const name = (i: number) => library.songs[i]?.title;
const [began, slowest] = [performance.now(), { ms: 0 }];
let last = "";
let lastDue: number | null = null;
let lastCourse = "";
let heardLast = "";
for (let at = 0; at < samples.length; at += 1024) {
  const start = performance.now();
  const heard = listener.hear(samples.subarray(at, at + 1024));
  slowest.ms = Math.max(slowest.ms, performance.now() - start);
  if (heard === null) continue;
  const { playing: p, preview } = heard;
  const s = heard.seconds + Number(from);
  const pv = preview === null ? "" : `${name(preview.song)}`;
  if (pv !== heardLast && pv !== "")
    console.log(
      `${s}s  heard on select: ${pv} (at ${(heard.seconds - (preview?.start ?? 0)).toFixed(0)}s of it)`,
    );
  heardLast = pv;
  if (heard.due !== null && heard.due !== lastDue) {
    console.log(`${s}s  CHOSEN: music due at ${(heard.due + Number(from)).toFixed(1)}`);
  }
  lastDue = heard.due;
  const now =
    p === null
      ? `recognising${heard.left === null ? "" : ` (${heard.left})`}`
      : `PLAYING ${name(p.song)} start ${(p.start + Number(from)).toFixed(2)} ${p.settled}`;
  const key = p === null ? now : `${p.song} ${p.settled} ${Math.round(p.start * 4)}`;
  if (key !== last) {
    console.log(
      `${s}s  ${now}  [agrees ${p?.agreement.toFixed(1) ?? "-"}, drums ${heard.drums?.score.toFixed(1)}/${heard.drums?.next.toFixed(1)}, music ${heard.music?.score}/${heard.music?.next}]`,
    );
    last = key;
  }
  if (p !== null) {
    const [a, b] = p.courses;
    const sure = `${p.course}${p.courseSure ? "" : "?"}`;
    if (sure !== lastCourse)
      console.log(
        `${s}s     course ${sure} ${a?.score.toFixed(1)} / ${b?.level} ${b?.score.toFixed(1)}`,
      );
    lastCourse = sure;
  }
}
const took = (performance.now() - began) / 1000;
console.log(
  `${(samples.length / SAMPLE_RATE).toFixed(0)}s heard in ${took.toFixed(0)}s, slowest step ${slowest.ms.toFixed(0)} ms, ${(process.memoryUsage().rss / 1e6).toFixed(0)} MB`,
);
