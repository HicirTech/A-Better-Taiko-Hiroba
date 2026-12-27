/** The listening mode's library: every current song's notes, and the music of the songs at hand. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import {
  type CourseLevel,
  FRAME_BITS,
  type PackedSong,
  packPairs,
  SPEED_UNIT,
  TIME_UNIT,
} from "../../src/listen/library";
import { FARTHEST, type Peak, pairHash, SAMPLE_RATE } from "../../src/listen/sound";

const [ese, mapFile, listFile, peaksDir, out, pairsEach = "3"] = process.argv.slice(
  2,
) as string[] as [string, string, string, string, string, string?];

const LEVELS: Record<string, CourseLevel> = {
  "0": "easy",
  easy: "easy",
  "1": "normal",
  normal: "normal",
  "2": "hard",
  hard: "hard",
  "3": "oni",
  oni: "oni",
  "4": "ura",
  edit: "ura",
  ura: "ura",
};
interface Note {
  readonly time: number;
  readonly speed: number;
  readonly kind: number;
}
interface Read {
  readonly level: CourseLevel;
  readonly stars: number;
  readonly notes: readonly Note[];
}

function readTja(text: string): { readonly courses: readonly Read[]; readonly offset: number } {
  const courses: Read[] = [];
  let [bpm0, offset, stars, level, double, on] = [
    120,
    0,
    0,
    "oni" as CourseLevel | undefined,
    false,
    false,
  ];
  let [time, bpm, scroll, top, bottom, skip, branch] = [0, 120, 1, 4, 4, false, false];
  let bar: (string | (() => void))[] = [];
  let notes: Note[] = [];
  for (const raw of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.replace(/\/\/.*/, "").trim();
    const header = /^([A-Z]+):(.*)$/.exec(line);
    const [command, argument = ""] = line.split(/\s+/);
    if (header !== null && !on) {
      const value = (header[2] ?? "").trim();
      if (header[1] === "BPM") bpm0 = Number(value) || 120;
      else if (header[1] === "OFFSET") offset = Number(value) || 0;
      else if (header[1] === "LEVEL") stars = Number.parseInt(value, 10) || 0;
      else if (header[1] === "COURSE") {
        level = LEVELS[value.toLowerCase()];
        double = false;
      } else if (header[1] === "STYLE") double = /double|couple|2/i.test(value);
    } else if (command === "#START") {
      on = argument === "" && !double;
      [time, bpm, scroll, top, bottom, skip, branch, bar, notes] = [
        0,
        bpm0,
        1,
        4,
        4,
        false,
        false,
        [],
        [],
      ];
    } else if (command === "#END") {
      if (on && level !== undefined && notes.length > 20 && !courses.some((c) => c.level === level))
        courses.push({ level, stars, notes });
      on = false;
    } else if (!on || line === "") {
    } else if (command === "#BPMCHANGE")
      bar.push(() => {
        bpm = Number(argument) || bpm;
      });
    else if (command === "#SCROLL")
      bar.push(() => {
        scroll = Math.abs(Number.parseFloat(argument)) || scroll;
      });
    else if (command === "#DELAY")
      bar.push(() => {
        time += Number(argument) || 0;
      });
    else if (command === "#MEASURE")
      [top, bottom] = argument.split("/").map(Number) as [number, number];
    else if (command === "#BRANCHSTART") branch = true;
    else if (command === "#BRANCHEND") {
      branch = false;
      skip = false;
    } else if (branch && (line === "#N" || line === "#E")) skip = true;
    else if (branch && line === "#M") skip = false;
    else if (line.startsWith("#") || skip) {
    } else
      for (const sign of line) {
        if (sign !== ",") {
          if (/[0-9A-Z]/.test(sign)) bar.push(sign);
          continue;
        }
        const beats = (240 * top) / bottom;
        const places = bar.filter((one) => typeof one === "string").length;
        for (const one of bar) {
          if (typeof one !== "string") {
            one();
            continue;
          }
          if ("1234".includes(one)) notes.push({ time, speed: bpm * scroll, kind: Number(one) });
          time += beats / bpm / places;
        }
        if (places === 0) time += beats / bpm;
        bar = [];
      }
  }
  return { courses, offset };
}

// Each song's peaks, by the path of its audio in ESE.
const names: Record<string, string> = JSON.parse(
  readFileSync(join(peaksDir, "..", "names.json"), "utf8"),
);
const list = new Map<string, { title: string; titleZh: string | null; left?: boolean }>();
{
  const read = JSON.parse(readFileSync(listFile, "utf8"));
  for (const song of read.songs ?? read) list.set(String(song.songNo), song);
}
const map: Record<string, string> = JSON.parse(readFileSync(mapFile, "utf8"));
const songs: PackedSong[] = [];
const all: Note[] = [];
const pairs: number[] = [];
let missing = 0;
for (const [no, listed] of Object.entries(map)) {
  const path = listed.replaceAll("\\", "/");
  const file = join(ese, path);
  const known = list.get(no);
  if (!path.endsWith(".tja") || !existsSync(file)) {
    missing++;
    continue;
  }
  if (known?.left === true) continue;
  const text = readFileSync(file, "utf8");
  const wave = /^WAVE:(.*)$/m.exec(text)?.[1]?.trim() ?? "";
  const peaksFile = join(peaksDir, `${names[`${dirname(path)}/${wave}`]}.peaks`);
  const sound = existsSync(peaksFile) ? peaksFile : undefined;
  const { courses, offset } = readTja(text);
  if (courses.length === 0) continue;
  let seconds = Math.max(...courses.map((c) => (c.notes.at(-1)?.time ?? 0) - offset)) + 2;
  if (sound !== undefined) {
    const bytes = readFileSync(sound);
    const [length, ...points] = new Uint32Array(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
    );
    seconds = (length as number) / SAMPLE_RATE;
    const peaks: Peak[] = points.map((point) => [point >> 9, point & 511]);
    peaks.forEach((first, i) => {
      for (let j = i + 1, made = 0; j < peaks.length && made < Number(pairsEach); j++) {
        const second = peaks[j] as Peak;
        if (second[0] - first[0] > FARTHEST) break;
        const hash = pairHash(first, second);
        if (hash >= 0) {
          pairs.push(hash * 2 ** 24 + ((songs.length << FRAME_BITS) | first[0]));
          made++;
        }
      }
    });
  }
  songs.push({
    no,
    ja: known?.title ?? /^TITLE:(.*)$/m.exec(text)?.[1]?.trim() ?? no,
    zh: known?.titleZh ?? null,
    sec: Math.round(seconds * 100) / 100,
    mus: sound !== undefined,
    dem: Number(/^DEMOSTART:\s*([\d.]+)/m.exec(text)?.[1] ?? 0),
    crs: courses.map(({ level, stars, notes }) => {
      const usual = notes.map((note) => note.speed).sort((a, b) => a - b)[
        notes.length >> 1
      ] as number;
      for (const note of notes)
        all.push({ time: note.time - offset, speed: note.speed / usual, kind: note.kind });
      return { lv: level, st: stars, n: notes.length };
    }),
  });
}
const sorted = Float64Array.from(pairs).sort();
const notes = new Uint8Array(all.length * 4);
new Uint16Array(notes.buffer, 0, all.length).set(
  all.map((n) => Math.max(0, Math.round(n.time / TIME_UNIT))),
);
notes.set(
  all.map((n) => Math.min(255, Math.round(n.speed / SPEED_UNIT))),
  all.length * 2,
);
notes.set(
  all.map((n) => n.kind),
  all.length * 3,
);
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "songs.json"), JSON.stringify(songs));
writeFileSync(join(out, "notes.bin"), notes);
writeFileSync(join(out, "music.bin"), packPairs(sorted));
console.log(
  songs.length,
  "songs,",
  songs.filter((s) => s.mus).length,
  "with music,",
  all.length,
  "notes,",
  pairs.length,
  "pairs,",
  missing,
  "without a file",
);
