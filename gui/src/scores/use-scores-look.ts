import { useCallback, useEffect, useState } from "react";

import {
  type ScoreFilter,
  type ScoreSort,
  type SortChoice,
  sortOf,
  startingFilter,
} from "../shared/scores/score-order";
import type { ShownDifficulty } from "../shared/song-catalogue/shown-difficulty";

interface Look {
  readonly query: string;
  readonly filter: ScoreFilter;
  readonly sort: ScoreSort | null;
}

/** What Scores is searched for, narrowed to and sorted by, held while a read draws it anew. */
export interface ScoresLook extends Look {
  readonly search: (query: string) => void;
  readonly narrow: (part: Partial<ScoreFilter>) => void;
  readonly sortBy: (sort: ScoreSort | null) => void;
  /** Back to what Settings starts it on, as the page is left. */
  readonly reset: () => void;
}

export function useScoresLook(
  shownDifficulty: ShownDifficulty,
  startingSort: SortChoice,
): ScoresLook {
  const started = useCallback(
    (): Look => ({
      query: "",
      filter: startingFilter(shownDifficulty),
      sort: sortOf(startingSort),
    }),
    [shownDifficulty, startingSort],
  );
  const [look, setLook] = useState(started);
  const search = useCallback((query: string) => setLook((now) => ({ ...now, query })), []);
  const narrow = useCallback(
    (part: Partial<ScoreFilter>) =>
      setLook((now) => ({ ...now, filter: { ...now.filter, ...part } })),
    [],
  );
  const sortBy = useCallback((sort: Look["sort"]) => setLook((now) => ({ ...now, sort })), []);
  const reset = useCallback(() => setLook(started()), [started]);
  // Settings' choices change while Scores is away: it opens on the new ones.
  useEffect(reset, [reset]);
  return { ...look, search, narrow, sortBy, reset };
}
