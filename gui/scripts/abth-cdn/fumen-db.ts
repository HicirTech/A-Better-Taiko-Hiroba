import { isRecord } from "../../../core/src/guards";
import { parseOurTaikoV1Data } from "../../../core/src/rating/ourtaiko-v1-data";

const FUMEN_DB_URL = "https://fumen-database.com/";
export const FUMEN_DB_PAUSE_MS = 5000;
export const USER_AGENT =
  "A-Better-Taiko-Hiroba ABTH CDN (+https://github.com/HicirTech/A-Better-Taiko-Hiroba)";

const CREDIT =
  "Chart constants and measurements are from 太鼓の達人 譜面とかデータベース (fumen-database.com), republished here with its operator's leave.";
const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_AGE_MS = 30 * DAY_MS;

type Level = 4 | 5;
const LEVELS: readonly (readonly [Level, "oni" | "ura"])[] = [
  [4, "oni"],
  [5, "ura"],
];

/** A chart as OurTaiko's V1 feed holds it, with when its page was read. */
interface FumenChart {
  readonly constant: number;
  readonly totalNotes: number;
  readonly rollSeconds: number;
  readonly balloonCount: number;
  readonly composite: number;
  readonly avgDensity: number;
  readonly instDensity: number;
  readonly separation: number;
  readonly bpmChange: number;
  readonly hsChange: number;
  readonly readAt: string;
}

interface SupplementSong {
  readonly id: number;
  readonly title: string;
  readonly constants: { readonly oni?: FumenChart; readonly ura?: FumenChart };
}

export interface Supplement {
  readonly source: string;
  readonly credit: string;
  readonly difficultyReadAt: string;
  readonly songs: readonly SupplementSong[];
}

interface TableRow {
  readonly songNo: number;
  readonly level: Level;
  readonly title: string;
  readonly constant: number;
}

/** A run that must end with nothing written: a status, or a page that does not read. */
export class FumenDbError extends Error {}

const ENTITIES: Readonly<Record<string, string>> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};
const textOf = (html: string) =>
  html.replace(/&(?:amp|lt|gt|quot|#39);/g, (all) => ENTITIES[all] ?? all);

/** The charts of FumenDB's difficulty table, with their constants; other levels are left out. */
export function parseDifficultyTable(html: string): readonly TableRow[] {
  const rows: TableRow[] = [];
  for (const chunk of html.split('<div class="table table_grid_difficulty').slice(1)) {
    const constant = Number(/data-value="([\d.]+)"/.exec(chunk)?.[1]);
    const link = /<a href="\/song\/(\d+)-([45])\/">([^<]*)<\/a>/.exec(chunk);
    const songNo = Number(link?.[1]);
    if (link !== null && constant > 0 && songNo > 0) {
      rows.push({
        songNo,
        level: link[2] === "5" ? 5 : 4,
        title: textOf(link[3] ?? "").trim(),
        constant,
      });
    }
  }
  return rows;
}

/** The number in the cell after an image: undefined with no image, NaN when it is no number. */
function valueAfter(html: string, image: string): number | undefined {
  const at = html.indexOf(image);
  if (at < 0) {
    return undefined;
  }
  const cell = /<p>([\s\S]*?)<\/p>/
    .exec(html.slice(at))?.[1]
    ?.replace(/<span[\s\S]*?<\/span>/g, "");
  return cell === undefined || cell.trim() === "" ? Number.NaN : Number(cell);
}

const numberOrZero = (value: number | undefined) =>
  value !== undefined && Number.isFinite(value) ? value : 0;

function radarOf(html: string, name: string): number | null {
  const text = new RegExp(`${name}:\\s*'([^']*)'`).exec(html)?.[1];
  const value = Number(text ?? Number.NaN);
  return Number.isFinite(value) ? value : null;
}

/** A chart's page read as a chart, or null when its constant or notes do not read. */
export function parseChartPage(html: string, readAt: string): FumenChart | null {
  const constant = Number(/id="score_const_origin">\s*([\d.]+)\s*</.exec(html)?.[1]);
  const totalNotes = valueAfter(html, "title_combo.png");
  // V1 rates neither: a line that is missing or does not read stops nothing.
  const rollSeconds = numberOrZero(valueAfter(html, "title_rollTime.png"));
  const balloonCount = numberOrZero(valueAfter(html, "title_balloonNum.png"));
  const radar = [
    "radar_compound",
    "radar_density_ave",
    "radar_density_inst",
    "radar_division",
    "radar_change_bpm",
    "radar_change_hs",
  ].map((name) => radarOf(html, name));
  const [composite, avgDensity, instDensity, separation, bpmChange, hsChange] = radar;
  if (
    !(constant > 0) ||
    totalNotes === undefined ||
    !Number.isInteger(totalNotes) ||
    totalNotes <= 0 ||
    radar.includes(null)
  ) {
    return null;
  }
  return {
    constant,
    totalNotes,
    rollSeconds,
    balloonCount,
    composite: composite ?? 0,
    avgDensity: avgDensity ?? 0,
    instDensity: instDensity ?? 0,
    separation: separation ?? 0,
    bpmChange: bpmChange ?? 0,
    hsChange: hsChange ?? 0,
    readAt,
  };
}

const CHART_FIELDS = [
  "constant",
  "totalNotes",
  "rollSeconds",
  "balloonCount",
  "composite",
  "avgDensity",
  "instDensity",
  "separation",
  "bpmChange",
  "hsChange",
] as const;

function chartOf(value: unknown): FumenChart | null {
  if (!isRecord(value) || typeof value.readAt !== "string") {
    return null;
  }
  const numbers = CHART_FIELDS.map((field) => value[field]);
  return numbers.every((number) => typeof number === "number" && Number.isFinite(number))
    ? (value as unknown as FumenChart)
    : null;
}

/** A kept file as the script wrote it, or null when it is none; unreadable charts are left out. */
export function readKept(value: unknown): Supplement | null {
  if (
    !isRecord(value) ||
    typeof value.difficultyReadAt !== "string" ||
    !Array.isArray(value.songs)
  ) {
    return null;
  }
  const songs = value.songs.flatMap((song): SupplementSong[] => {
    if (!isRecord(song) || typeof song.id !== "number" || !isRecord(song.constants)) {
      return [];
    }
    const oni = chartOf(song.constants.oni);
    const ura = chartOf(song.constants.ura);
    return oni === null && ura === null
      ? []
      : [
          {
            id: song.id,
            title: typeof song.title === "string" ? song.title : "",
            constants: { ...(oni && { oni }), ...(ura && { ura }) },
          },
        ];
  });
  return { source: FUMEN_DB_URL, credit: CREDIT, difficultyReadAt: value.difficultyReadAt, songs };
}

const withoutReadAt = (file: Supplement | null) =>
  JSON.stringify(
    (file?.songs ?? []).map(({ id, title, constants }) => [
      id,
      title,
      ...LEVELS.map(([, key]) => {
        const { readAt: _readAt, ...chart } = constants[key] ?? {};
        return chart;
      }),
    ]),
  );

/** Whether two files hold the same songs, `readAt` and `difficultyReadAt` aside. */
export const sameSongs = (one: Supplement | null, other: Supplement | null): boolean =>
  withoutReadAt(one) === withoutReadAt(other);

interface UpdateParts {
  readonly kept: Supplement | null;
  /** OurTaiko's V1 feed, as parsed JSON. */
  readonly feed: unknown;
  readonly now: Date;
  /** The text at an address; throws a `FumenDbError` on any status but 200. */
  get(url: string): Promise<string>;
  /** The wait between two requests to FumenDB. */
  pause(): Promise<void>;
}

interface Updated {
  readonly file: Supplement;
  readonly summary: string;
}

/** The supplement of a run: the charts FumenDB has and OurTaiko lacks, read as little as may be. */
export async function updateSupplement(parts: UpdateParts): Promise<Updated> {
  const { kept, feed, now, get, pause } = parts;
  const ourTaiko = parseOurTaikoV1Data(feed);
  if (ourTaiko === null) {
    throw new FumenDbError("OurTaiko's feed is no list");
  }
  const lacks = (songNo: number, level: Level) => !ourTaiko.get(String(songNo))?.has(level);
  const keptCharts = new Map<string, { title: string; chart: FumenChart }>();
  for (const song of kept?.songs ?? []) {
    for (const [level, key] of LEVELS) {
      const chart = song.constants[key];
      if (chart !== undefined && lacks(song.id, level)) {
        keptCharts.set(`${song.id}-${level}`, { title: song.title, chart });
      }
    }
  }
  const age = now.getTime() - Date.parse(kept?.difficultyReadAt ?? "");
  const tableDue = kept === null || !(age < DAY_MS);
  const nowText = now.toISOString();
  let requests = 0;
  const fromFumenDb = async (url: string) => {
    if (requests++ > 0) {
      await pause();
    }
    return get(url);
  };

  let charts = keptCharts;
  let rowCount: number | null = null;
  let pages = 0;
  if (tableDue) {
    const rows = parseDifficultyTable(await fromFumenDb(`${FUMEN_DB_URL}difficulty`));
    if (rows.length === 0) {
      throw new FumenDbError("FumenDB's difficulty table holds no chart");
    }
    rowCount = rows.length;
    charts = new Map();
    for (const row of rows.filter(({ songNo, level }) => lacks(songNo, level))) {
      const key = `${row.songNo}-${row.level}`;
      const have = keptCharts.get(key);
      const fresh =
        have !== undefined &&
        have.chart.constant === row.constant &&
        now.getTime() - Date.parse(have.chart.readAt) < PAGE_AGE_MS;
      if (have !== undefined && fresh) {
        charts.set(key, have);
        continue;
      }
      const address = `${FUMEN_DB_URL}song/${key}/`;
      const chart = parseChartPage(await fromFumenDb(address), nowText);
      if (chart === null) {
        throw new FumenDbError(`${address} does not read as a chart`);
      }
      pages += 1;
      charts.set(key, { title: row.title, chart });
    }
  }

  const songs = new Map<number, { title: string; constants: SupplementSong["constants"] }>();
  for (const [key, { title, chart }] of charts) {
    const [id, level] = key.split("-").map(Number);
    const name = LEVELS.find(([number]) => number === level)?.[1];
    if (id === undefined || name === undefined) {
      continue;
    }
    const song = songs.get(id) ?? { title, constants: {} };
    songs.set(id, { title: song.title, constants: { ...song.constants, [name]: chart } });
  }
  const file: Supplement = {
    source: FUMEN_DB_URL,
    credit: CREDIT,
    difficultyReadAt: tableDue ? nowText : (kept?.difficultyReadAt ?? nowText),
    songs: [...songs]
      .sort(([one], [other]) => one - other)
      .map(([id, { title, constants }]) => ({ id, title, constants })),
  };
  const table = rowCount === null ? "table not read" : `has ${rowCount} charts`;
  return {
    file,
    summary: `FumenDB ${table}, OurTaiko lacks ${charts.size}, pages read ${pages}, charts kept ${charts.size - pages}`,
  };
}
