import type { Translator } from "@abth/i18n";
import { Box, Stack } from "@mui/material";
import type { ReactNode } from "react";

import type { PictureLane } from "../pictures/picture-lane";
import type { SystemToast } from "../platform";
import type { ItemChange } from "../profile/legend-item";
import { ShareBlock, type ShareItem } from "../profile/share-block";
import {
  CROWN_COLOUR,
  CROWNS_WORST_FIRST,
  RANK_COLOUR,
  RANKS_WORST_FIRST,
} from "../shared/panel-colours";
import type { ProfileView } from "../shared/session-port";
import type { TodaysChange } from "../shared/todays-change/todays-change";

/** The first of the Miyabi ranks, on Hiroba's scale of score ranks. */
const MIYABI = 5;
/** The score ranks and the crowns side by side, in two equal columns. */
const PANEL_COLUMNS = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  columnGap: 4,
} as const;

/** A count's change as its legend item shows and says it; none for no change. */
function itemChange(
  count: number,
  since: string | null,
  { t, number, dateTime }: Translator,
): ItemChange | undefined {
  if (count === 0) {
    return undefined;
  }

  const shown = `${count > 0 ? "+" : "−"}${number(Math.abs(count))}`;
  return {
    shown,
    said:
      since === null
        ? t("panel.changeToday", { change: shown })
        : t("panel.changeSince", { change: shown, time: dateTime(since) }),
  };
}

/** When a block's changes count from, where that is before the day before. */
const noteOf = (since: string | null, items: readonly ShareItem[], { t, dateTime }: Translator) =>
  since === null || items.every((item) => item.change === undefined)
    ? undefined
    : t("panel.since", { time: dateTime(since) });

export function PanelCard({
  crowns,
  ranks,
  change,
  lane,
  toast,
  i18n,
  above,
}: {
  crowns: ProfileView["crowns"];
  ranks: ProfileView["panel"]["ranks"];
  /** What each count gained or lost today; none shows no change. */
  change: TodaysChange | null;
  lane: PictureLane;
  toast: SystemToast | undefined;
  i18n: Translator;
  /** What stands over each block: the blocks then go in `PANEL_COLUMNS`, not one above the other. */
  above?: { readonly ranks: ReactNode; readonly crowns: ReactNode } | undefined;
}) {
  const { t } = i18n;
  const since = change?.since ?? null;
  const rankItems: ShareItem[] = RANKS_WORST_FIRST.map((rank) => ({
    id: `rank-${rank}`,
    name: t(`scoreRank.${rank}`),
    count: ranks[rank],
    colour: RANK_COLOUR[rank],
    icon: { kind: "rankIcon", rank },
    // In two lines, Miyabi's three and Kiwami first, then Iki's three.
    line: rank >= MIYABI ? 1 : 2,
    change: change === null ? undefined : itemChange(change.ranks[rank], since, i18n),
  }));
  const crownItems: ShareItem[] = CROWNS_WORST_FIRST.map((crown) => ({
    id: `crowns-${crown}`,
    name: t(`crowns.${crown}`),
    count: crowns[crown],
    colour: CROWN_COLOUR[crown],
    icon: { kind: "crownIcon", crown },
    change: change === null ? undefined : itemChange(change.crowns[crown], since, i18n),
  }));
  const ranksBlock = (
    <ShareBlock
      id="ranks"
      heading={t("panel.ranks")}
      note={noteOf(since, rankItems, i18n)}
      items={rankItems}
      lane={lane}
      toast={toast}
      i18n={i18n}
    />
  );
  const crownsBlock = (
    <ShareBlock
      id="crowns"
      heading={t("crowns.heading")}
      note={noteOf(since, crownItems, i18n)}
      items={crownItems}
      lane={lane}
      toast={toast}
      i18n={i18n}
    />
  );
  if (above === undefined) {
    return (
      <Stack id="panel" spacing={3}>
        {ranksBlock}
        {crownsBlock}
      </Stack>
    );
  }
  return (
    <Box id="panel" sx={PANEL_COLUMNS}>
      <Stack spacing={3}>
        {above.ranks}
        {ranksBlock}
      </Stack>
      <Stack spacing={3}>
        {above.crowns}
        {crownsBlock}
      </Stack>
    </Box>
  );
}
