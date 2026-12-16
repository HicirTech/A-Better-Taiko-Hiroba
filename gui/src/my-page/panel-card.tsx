import type { Translator } from "@abth/i18n";
import { Box, Stack } from "@mui/material";
import type { ReactNode } from "react";

import type { PictureLane } from "../pictures/picture-lane";
import type { SystemToast } from "../platform";
import { ShareBlock, type ShareItem } from "../profile/share-block";
import {
  CROWN_COLOUR,
  CROWNS_WORST_FIRST,
  RANK_COLOUR,
  RANKS_WORST_FIRST,
} from "../shared/panel-colours";
import type { ProfileView } from "../shared/session-port";

/** The first of the Miyabi ranks, on Hiroba's scale of score ranks. */
const MIYABI = 5;
/** The score ranks and the crowns side by side, in two equal columns. */
const PANEL_COLUMNS = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  columnGap: 4,
} as const;

/** What stands under each block's heading in the picture, in place of its bar. */
interface PictureCharts {
  readonly ranks: ReactNode;
  readonly crowns: ReactNode;
}

export function PanelCard({
  crowns,
  ranks,
  lane,
  toast,
  i18n,
  picture,
}: {
  crowns: ProfileView["crowns"];
  ranks: ProfileView["panel"]["ranks"];
  lane: PictureLane;
  toast: SystemToast | undefined;
  i18n: Translator;
  /** In the picture: counts, no bars, and the blocks in two columns where there are charts. */
  picture?: { readonly charts: PictureCharts | null } | undefined;
}) {
  const { t } = i18n;
  const rankItems: ShareItem[] = RANKS_WORST_FIRST.map((rank) => ({
    id: `rank-${rank}`,
    name: t(`scoreRank.${rank}`),
    count: ranks[rank],
    colour: RANK_COLOUR[rank],
    icon: { kind: "rankIcon", rank },
    // In two lines, Miyabi's three and Kiwami first, then Iki's three.
    line: rank >= MIYABI ? 1 : 2,
  }));
  const crownItems: ShareItem[] = CROWNS_WORST_FIRST.map((crown) => ({
    id: `crowns-${crown}`,
    name: t(`crowns.${crown}`),
    count: crowns[crown],
    colour: CROWN_COLOUR[crown],
    icon: { kind: "crownIcon", crown },
  }));
  const ranksBlock = (
    <ShareBlock
      id="ranks"
      heading={t("panel.ranks")}
      items={rankItems}
      picture={picture && { chart: picture.charts?.ranks }}
      lane={lane}
      toast={toast}
      i18n={i18n}
    />
  );
  const crownsBlock = (
    <ShareBlock
      id="crowns"
      heading={t("crowns.heading")}
      items={crownItems}
      picture={picture && { chart: picture.charts?.crowns }}
      lane={lane}
      toast={toast}
      i18n={i18n}
    />
  );
  if ((picture?.charts ?? null) === null) {
    return (
      <Stack id="panel" spacing={3}>
        {ranksBlock}
        {crownsBlock}
      </Stack>
    );
  }
  return (
    <Box id="panel" sx={PANEL_COLUMNS}>
      {ranksBlock}
      {crownsBlock}
    </Box>
  );
}
