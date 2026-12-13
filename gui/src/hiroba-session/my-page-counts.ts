import { isRecord } from "@abth/core";

import type { HirobaSessionPort, MyPageCounts, ProfileView } from "../shared/session-port";
import { crownsIn, isMoment, type KeptProfile, panelIn } from "./kept-profile";
import type { KeptStore } from "./kept-things";

// Room for a day's first read whatever hour starts the day, a clock change or a new time zone.
const KEPT_MS = 48 * 60 * 60 * 1000;

const timeOf = (counts: MyPageCounts) => Date.parse(counts.fetchedAt);
const byTime = (one: MyPageCounts, other: MyPageCounts) => timeOf(one) - timeOf(other);

/** `read` among `kept`, oldest first: the reads of the 48 hours before the newest, and one more. */
export function withMyPageCounts(
  kept: readonly MyPageCounts[],
  read: MyPageCounts,
): MyPageCounts[] {
  const reads = [...kept, read].sort(byTime);
  const from = timeOf(reads.at(-1) ?? read) - KEPT_MS;
  const lastBefore = reads.findLastIndex((counts) => timeOf(counts) <= from);
  return reads.slice(Math.max(0, lastBefore));
}

/** The well-formed reads of stored counts, oldest first; none for what is not a list. */
export function readMyPageCounts(stored: unknown): MyPageCounts[] | null {
  return Array.isArray(stored) ? stored.flatMap(countsIn).sort(byTime) : null;
}

function countsIn(value: unknown): MyPageCounts[] {
  if (!isRecord(value)) {
    return [];
  }

  const { fetchedAt } = value;
  const crowns = crownsIn(value.crowns);
  const panel = panelIn(value.panel);
  return isMoment(fetchedAt) && crowns !== null && panel !== null
    ? [{ crowns, panel, fetchedAt }]
    : [];
}

/** The port's verb on the kept counts, and the keeping of each read's. Asks no site anything. */
export interface MyPageCountsKept extends Pick<HirobaSessionPort, "myPageCounts"> {
  /** Keeps the counts of a read of the player's my page; `earlier` is the profile kept before it. */
  keep(taikoNo: string, view: ProfileView, earlier: KeptProfile | null): Promise<void>;
}

export function createMyPageCounts({
  store,
  owner,
}: {
  readonly store: KeptStore<readonly MyPageCounts[]>;
  readonly owner: () => string | null;
}): MyPageCountsKept {
  return {
    async myPageCounts() {
      const taikoNo = owner();
      return taikoNo === null ? [] : store.load(taikoNo);
    },
    async keep(taikoNo, { crowns, panel, fetchedAt }, earlier) {
      try {
        const loaded = await store.load(taikoNo);
        // The first read after an update has no kept counts: the profile kept before it is the read before.
        const kept =
          loaded.length === 0 && earlier?.taikoNo === taikoNo
            ? [
                {
                  crowns: earlier.view.crowns,
                  panel: earlier.view.panel,
                  fetchedAt: earlier.view.fetchedAt,
                },
              ]
            : loaded;
        await store.save(taikoNo, withMyPageCounts(kept, { crowns, panel, fetchedAt }));
      } catch {
        // The day's change is a convenience: the read of my page stands without it.
      }
    },
  };
}
