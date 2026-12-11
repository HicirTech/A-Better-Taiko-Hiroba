import { SCORE_RANK_TIERS, type ScoreRank } from "@abth/core";

import type { CrownKind } from "./session-port";

/** 虹極's colours, and the donderful crown's: both are rainbows on Hiroba's icons. */
const RAINBOW = "linear-gradient(90deg, #ff5f6d, #ffc371, #47e891, #4facfe, #a86cf5)";

export const RANKS_WORST_FIRST: readonly ScoreRank[] = SCORE_RANK_TIERS.flatMap(
  (tier) => tier.ranks,
);

export const CROWNS_WORST_FIRST: readonly CrownKind[] = ["silver", "gold", "donderful"];

// From each rank's icon; white is drawn grey so it shows on a light background.
export const RANK_COLOUR: Readonly<Record<ScoreRank, string>> = {
  2: "#bdbdbd",
  3: "#b87333",
  4: "#8fa9bd",
  5: "#d4a017",
  6: "#f48fb1",
  7: "#9c6ade",
  8: RAINBOW,
};

export const CROWN_COLOUR = { silver: "#abcdcd", gold: "#e3c63a", donderful: RAINBOW } as const;

/** A chart never played, and one played but not cleared: greys under the crowns' colours. */
export const UNCLEARED_COLOUR = {
  none: "light-dark(#dfe3e8, #3a4047)",
  played: "light-dark(#8c97a5, #7a8594)",
} as const;
