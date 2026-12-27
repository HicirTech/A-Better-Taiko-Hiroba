import type { KeptSource, KeptSources } from "./kept-sources";
import type { SourceId, SourceSongs } from "./merge-songs";

const HOUR_MS = 60 * 60 * 1000;
// Under a day, as a scheduled run starts some minutes early or late.
export const DAILY_MS = 20 * HOUR_MS;

/** A read that brings much less than the last one is taken as cut short. */
const LEAST_SHARE = 0.9;

export interface SourceRead<Id extends SourceId> {
  readonly songs: SourceSongs[Id];
  readonly version: string | null;
}

/** How one source is read, `everyMs` apart; `read` answers null when nothing in it has moved. */
export interface SourceReader<Id extends SourceId> {
  readonly everyMs: number;
  /** Whether songs kept earlier hold all that is kept now; those that do not are read at once. */
  readonly isCurrent?: (kept: KeptSource<Id>) => boolean;
  read(kept: KeptSource<Id> | undefined, others: KeptSources): Promise<SourceRead<Id> | null>;
}

export type SourceReaders = { readonly [Id in SourceId]: SourceReader<Id> };

/** Stands in for a source's reader in a run that leaves the source alone. */
export const notAsked = <Id extends SourceId>(): SourceReader<Id> => ({
  everyMs: Number.POSITIVE_INFINITY,
  read: async () => null,
});

export interface UpdatedSources {
  readonly kept: KeptSources;
  /** What became of each source, a line each. */
  readonly log: readonly string[];
}

async function updated<Id extends SourceId>(
  id: Id,
  { everyMs, isCurrent = () => true, read }: SourceReader<Id>,
  kept: KeptSource<Id> | undefined,
  others: KeptSources,
  now: Date,
): Promise<{ readonly kept: KeptSource<Id> | undefined; readonly line: string }> {
  // Songs of an older shape help the next read, but are never listed.
  const usable = kept !== undefined && isCurrent(kept) ? kept : undefined;
  if (usable !== undefined && now.getTime() - Date.parse(usable.triedAt) < everyMs) {
    return { kept: usable, line: `${id}: not due, last read ${usable.readAt}` };
  }
  const readAt = now.toISOString();
  try {
    const answer = await read(kept, others);
    if (answer === null) {
      return { kept: usable, line: `${id}: has not moved` };
    }
    const { songs, version } = answer;
    const least = Math.max(1, (kept?.songs.length ?? 0) * LEAST_SHARE);
    if (songs.length < least) {
      throw new Error(`gave ${songs.length} songs, ${kept?.songs.length ?? 0} the last time`);
    }
    return {
      kept: { readAt, triedAt: readAt, version, songs },
      line: `${id}: read ${songs.length} songs`,
    };
  } catch (failure) {
    const why = failure instanceof Error ? failure.message : String(failure);
    return {
      kept: usable && { ...usable, triedAt: readAt },
      line: `${id}: failed, its last read stays: ${why}`,
    };
  }
}

/** Every source read that is due, wikiwiki last; one that fails stays as last read. */
export async function updateSources(
  readers: SourceReaders,
  kept: KeptSources,
  now: Date,
): Promise<UpdatedSources> {
  const [official, ourtaiko, ese, taikoWiki] = await Promise.all([
    updated("official", readers.official, kept.official, kept, now),
    updated("ourtaiko", readers.ourtaiko, kept.ourtaiko, kept, now),
    updated("ese", readers.ese, kept.ese, kept, now),
    updated("taikoWiki", readers.taikoWiki, kept.taikoWiki, kept, now),
  ]);
  const others: KeptSources = {
    ...(official.kept && { official: official.kept }),
    ...(ourtaiko.kept && { ourtaiko: ourtaiko.kept }),
    ...(ese.kept && { ese: ese.kept }),
    ...(taikoWiki.kept && { taikoWiki: taikoWiki.kept }),
  };
  // The others tell whether wikiwiki's table can have anything new.
  const wikiwiki = await updated("wikiwiki", readers.wikiwiki, kept.wikiwiki, others, now);
  return {
    kept: { ...others, ...(wikiwiki.kept && { wikiwiki: wikiwiki.kept }) },
    log: [official, ourtaiko, ese, taikoWiki, wikiwiki].map(({ line }) => line),
  };
}
