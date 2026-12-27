/** Keeps the strongest points of each decoded song: peaks-of.ts <folder of .pcm> <folder of peaks>, and drops the sound. */
import { readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { MUSIC_HOP, MUSIC_SIZE, type Peak, PeakFinder } from "../../src/listen/sound";

const [from, to] = process.argv.slice(2) as [string, string];
for (const name of readdirSync(from).filter((one) => one.endsWith(".pcm"))) {
  const bytes = readFileSync(join(from, name));
  const samples = Float32Array.from(
    new Int16Array(bytes.buffer, bytes.byteOffset, bytes.length >> 1),
    (v) => v / 32768,
  );
  const finder = new PeakFinder(12, 20);
  const peaks: Peak[] = [];
  for (let at = 0; at + MUSIC_SIZE <= samples.length; at += MUSIC_HOP)
    finder.frame(samples, at, peaks);
  writeFileSync(
    join(to, name.replace(".pcm", ".peaks")),
    Uint32Array.from([samples.length, ...peaks.map(([frame, bin]) => (frame << 9) | bin)]),
  );
  rmSync(join(from, name));
}
