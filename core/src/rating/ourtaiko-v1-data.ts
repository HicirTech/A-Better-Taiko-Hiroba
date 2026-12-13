import { isRecord } from "../guards";
import type { Level } from "../hiroba-models";
import { isMeasure, songNoOf } from "./ourtaiko-feed";
import type { OurTaikoV1Chart, OurTaikoV1Data } from "./ourtaiko-v1";

const LEVEL_OF_KEY: readonly (readonly [string, Level])[] = [
  ["oni", 4],
  ["ura", 5],
];

interface FeedEntry {
  readonly songNo: string;
  readonly constants: Record<string, unknown>;
  readonly charts: ReadonlyMap<Level, OurTaikoV1Chart>;
}

function readEntry(entry: unknown): FeedEntry | null {
  const songNo = isRecord(entry) ? songNoOf(entry.id) : null;
  const constants = isRecord(entry) ? entry.constants : undefined;
  if (songNo === null || !isRecord(constants)) {
    return null;
  }
  const charts = new Map(
    LEVEL_OF_KEY.flatMap(([key, level]) => {
      const chart = chartOf(constants[key]);
      return chart === null ? [] : [[level, chart] as const];
    }),
  );
  return charts.size > 0 ? { songNo, constants, charts } : null;
}

/** OurTaiko's V1 feed, or null when it is no list; malformed songs and charts are left out. */
export function parseOurTaikoV1Data(answer: unknown): OurTaikoV1Data | null {
  if (!Array.isArray(answer)) {
    return null;
  }
  const songs = new Map<string, ReadonlyMap<Level, OurTaikoV1Chart>>();
  for (const entry of answer) {
    const read = readEntry(entry);
    if (read !== null) {
      songs.set(read.songNo, read.charts);
    }
  }
  return songs;
}

/** The feed with the charts of a supplement's `songs` that its own songs lack; the feed's win. */
export function withV1Supplement(feed: unknown, supplement: unknown): unknown {
  const extra = isRecord(supplement) ? supplement.songs : undefined;
  if (!Array.isArray(feed) || !Array.isArray(extra)) {
    return feed;
  }
  const merged: unknown[] = [...feed];
  const placeOf = new Map<string, number>();
  feed.forEach((entry, place) => {
    const read = readEntry(entry);
    if (read !== null) {
      placeOf.set(read.songNo, place);
    }
  });
  for (const entry of extra) {
    const added = readEntry(entry);
    if (added === null) {
      continue;
    }
    const place = placeOf.get(added.songNo);
    const have = place === undefined ? null : readEntry(merged[place]);
    if (place === undefined || have === null) {
      placeOf.set(added.songNo, merged.length);
      merged.push(entry);
      continue;
    }
    const missing = LEVEL_OF_KEY.filter(
      ([, level]) => added.charts.has(level) && !have.charts.has(level),
    );
    if (missing.length > 0) {
      merged[place] = {
        ...(merged[place] as object),
        constants: {
          ...have.constants,
          ...Object.fromEntries(missing.map(([key]) => [key, added.constants[key]])),
        },
      };
    }
  }
  return merged;
}

function chartOf(value: unknown): OurTaikoV1Chart | null {
  if (!isRecord(value)) {
    return null;
  }
  const { constant, totalNotes, composite, avgDensity, instDensity, separation, bpmChange } = value;
  if (
    !isMeasure(constant) ||
    constant === 0 ||
    typeof totalNotes !== "number" ||
    !Number.isInteger(totalNotes) ||
    totalNotes <= 0 ||
    !isMeasure(composite) ||
    !isMeasure(avgDensity) ||
    !isMeasure(instDensity) ||
    !isMeasure(separation) ||
    !isMeasure(bpmChange)
  ) {
    return null;
  }
  return {
    constant,
    notes: totalNotes,
    composite,
    averageDensity: avgDensity,
    instantDensity: instDensity,
    separation,
    tempoChange: bpmChange,
  };
}
