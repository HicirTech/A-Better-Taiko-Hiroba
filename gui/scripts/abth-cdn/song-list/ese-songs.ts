import {
  type ChartFacts,
  courseLevel,
  DIFFICULTIES,
  type Difficulty,
  type Level,
  type SongBpm,
  tjaDensities,
} from "@abth/core";
import { type Levels, levelOf } from "./official-songs";

/** A chart's notes as ESE's file gives them. */
type EseChart = Omit<ChartFacts, "images">;

/** What one of ESE's chart files says of its song. */
export interface EseSong {
  /** Its number by OurTaiko's map, or null for a file the map does not name. */
  readonly songNo: string | null;
  /** The file inside ESE, or null where the map still names one ESE has moved. */
  readonly path: string | null;
  readonly titles: readonly string[];
  readonly titleZh: string | null;
  readonly subtitle: string | null;
  readonly levels: Levels;
  readonly bpm: Omit<SongBpm, "wobbles"> | null;
  readonly charts: Readonly<Partial<Record<Difficulty, EseChart>>>;
  /** The difficulties the file has for two players alone. */
  readonly twoPlayerOnly: readonly Difficulty[];
}

interface TjaHeads {
  readonly fields: ReadonlyMap<string, string>;
  readonly levels: ReadonlyMap<Level, number>;
  readonly twoPlayer: ReadonlySet<Level>;
  readonly tempos: readonly number[];
}

const isTempo = (value: number): boolean => Number.isFinite(value) && value > 0;

/** A file's headers and tempos; a two-player chart's are left out, as Hiroba has none. */
function headsOf(tja: string): TjaHeads {
  const fields = new Map<string, string>();
  const levels = new Map<Level, number>();
  const twoPlayer = new Set<Level>();
  const tempos: number[] = [];
  let level: Level | undefined;
  let stars: number | null = null;
  let double = false;
  for (const raw of tja.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    const header = /^([A-Z0-9]+):(.*)$/i.exec(line);
    const [command, argument = ""] = line.split(/\s+/);
    if (command === "#START" && argument === "" && !double) {
      if (level !== undefined && stars !== null && !levels.has(level)) {
        levels.set(level, stars);
      }
    } else if (command === "#START" && level !== undefined) {
      twoPlayer.add(level);
    } else if (command === "#BPMCHANGE" && !double) {
      tempos.push(Number(argument));
    }
    if (header === null) {
      continue;
    }
    const name = (header[1] ?? "").toUpperCase();
    const value = (header[2] ?? "").trim();
    if (name === "COURSE") {
      level = courseLevel(value);
      stars = null;
      double = false;
    } else if (name === "LEVEL") {
      stars = levelOf(Number.parseInt(value, 10));
    } else if (name === "STYLE") {
      double = /^(double|couple|2)$/i.test(value);
    } else if (name === "BPM") {
      tempos.push(Number(value));
    } else if (!fields.has(name) && value !== "") {
      fields.set(name, value);
    }
  }
  return { fields, levels, twoPlayer, tempos: tempos.filter(isTempo) };
}

const TENTH_OF_A_MS = 1e4;

/** Each chart's notes and length; a branched one's along its master path. */
function chartsOf(tja: string): EseSong["charts"] {
  const charts: Partial<Record<Difficulty, EseChart>> = {};
  for (const [level, density] of tjaDensities(tja)) {
    const difficulty = DIFFICULTIES[level - 1];
    const { notes, seconds } = density.branched ? density.lines.master : density.line;
    if (difficulty !== undefined) {
      charts[difficulty] = {
        maxCombo: notes,
        playTime: Math.round(seconds * TENTH_OF_A_MS) / TENTH_OF_A_MS,
        branched: density.branched,
      };
    }
  }
  return charts;
}

/** The facts of one chart file; the file itself is not kept. */
export function eseSongOf(songNo: string | null, path: string, tja: string): EseSong {
  const { fields, levels, twoPlayer, tempos } = headsOf(tja);
  const starsOf = (level: Level) => levels.get(level) ?? null;
  return {
    songNo,
    path,
    titles: ["TITLE", "TITLEJA"].flatMap((name) => fields.get(name) ?? []),
    titleZh: fields.get("TITLEZH") ?? null,
    // A subtitle's first two signs say how a simulator shows it.
    subtitle:
      (fields.get("SUBTITLEJA") ?? fields.get("SUBTITLE"))?.replace(/^(--|\+\+)/, "") || null,
    levels: {
      easy: starsOf(1),
      normal: starsOf(2),
      hard: starsOf(3),
      oni: starsOf(4),
      ura: starsOf(5),
    },
    bpm: tempos.length === 0 ? null : { min: Math.min(...tempos), max: Math.max(...tempos) },
    charts: chartsOf(tja),
    twoPlayerOnly: DIFFICULTIES.filter((_, at) => {
      const level = (at + 1) as Level;
      return twoPlayer.has(level) && !levels.has(level);
    }),
  };
}
