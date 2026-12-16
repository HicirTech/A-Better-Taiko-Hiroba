import type { Translator } from "@abth/i18n";
import { Box, Skeleton, Stack } from "@mui/material";
import { useRef } from "react";
import { HIROBA_BLOCK, hirobaPx, MAX_BLOCK_SCALE } from "../pictures/hiroba-px";
import { type PictureLane, viewOf } from "../pictures/picture-lane";
import { useDrawnTop } from "../pictures/use-drawn-top";
import { IN_THE_WINDOW, usePicture } from "../pictures/use-picture";
import { MY_DON, MyDonPortrait } from "../profile/my-don-portrait";
import {
  plateBandTop,
  plateHeightRatio,
  TitlePlate,
  TitlePlateSkeleton,
} from "../profile/title-plate";
import type { PictureView, PictureWant, ProfileView } from "../shared/session-port";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import type { OpenAction } from "../ui/open-button";
import { ReadFailureAlert } from "../ui/read-failure-alert";
import { panelHeightRatio, ScorePanel, scorePanelWant } from "./score-panel";

// Hiroba's header, #mydon_area: 290 pixels wide.
const AREA_WIDTH = 290;
const hp = hirobaPx(AREA_WIDTH);
const PANEL_MARGIN = 5;
const PORTRAIT_SIDE_ABOVE = 136;
// The plate's columns under the portrait, which stands above it on a phone.
const UNDER_PORTRAIT_FROM = (AREA_WIDTH - PORTRAIT_SIDE_ABOVE) / 2 / AREA_WIDTH;
const UNDER_PORTRAIT_TO = 1 - UNDER_PORTRAIT_FROM;
const COLUMN_GAP_PX = 16;
const PLATE: PictureWant = { kind: "titlePlate" };

/** The tile's side over the column's width: the plate, the panel's margin and the panel. */
function tileSideRatio(plate: PictureView | null, art: PictureView | null): number {
  const panelWidth = (AREA_WIDTH - 2 * PANEL_MARGIN) / AREA_WIDTH;
  return plateHeightRatio(plate) + PANEL_MARGIN / AREA_WIDTH + panelWidth * panelHeightRatio(art);
}

/** The portrait's column beside the plate, or above it on a phone, and the plate's beside it. */
function headerGrid(tileSide: number) {
  return {
    display: "grid",
    width: 1,
    columnGap: `${COLUMN_GAP_PX}px`,
    alignItems: "start",
    justifyItems: "center",
    gridTemplateColumns: {
      xs: "minmax(0, 1fr)",
      sm: `minmax(0, ${tileSide}fr) minmax(0, 1fr)`,
    },
    maxWidth: {
      xs: AREA_WIDTH * MAX_BLOCK_SCALE,
      sm: (tileSide + 1) * AREA_WIDTH * MAX_BLOCK_SCALE + COLUMN_GAP_PX,
    },
  } as const;
}

const PORTRAIT_CELL = {
  position: "relative",
  zIndex: 1,
  width: { xs: `${(PORTRAIT_SIDE_ABOVE / AREA_WIDTH) * 100}%`, sm: 1 },
} as const;

// On a phone the plate's empty top tucks under the portrait, as near as the panel to the plate.
const plateTop = (tucked: number) => ({ mt: { xs: hp(PANEL_MARGIN - tucked), sm: 0 } });

/** The plate's top rows that draw nothing under the portrait, never its band: on a phone they tuck
 * under the portrait. In Hiroba pixels. */
function tuckedRows(plate: PictureView | null, drawnTop: number | null): number {
  const bandTop = plateBandTop(plate);
  return Math.min(drawnTop ?? bandTop, bandTop) * AREA_WIDTH * plateHeightRatio(plate);
}

export interface OverviewHeaderProps {
  readonly profile: ProfileView;
  /** What each count on the score panel gained or lost today; none shows no change. */
  readonly change: TodaysChange | null;
  readonly lane: PictureLane;
  readonly i18n: Translator;
  readonly portrait: OpenAction;
  readonly namePlate: OpenAction;
}

export function OverviewHeader({
  profile,
  change,
  lane,
  i18n,
  portrait,
  namePlate,
}: OverviewHeaderProps) {
  const { t } = i18n;
  const { dan } = profile;
  const plateBox = useRef<HTMLDivElement>(null);
  const portraitBox = useRef<HTMLSpanElement>(null);
  const panelBox = useRef<HTMLDivElement>(null);
  const plate = usePicture(lane, PLATE, plateBox, { ...IN_THE_WINDOW, order: 0 });
  const myDon = usePicture(lane, MY_DON, portraitBox, { ...IN_THE_WINDOW, order: 1 });
  const panel = usePicture(lane, scorePanelWant(profile.panel.countLevel), panelBox, {
    ...IN_THE_WINDOW,
    order: 2,
  });
  const plateView = viewOf(plate);
  const tileSide = tileSideRatio(plateView, viewOf(panel));
  const drawnTop = useDrawnTop(plateView, UNDER_PORTRAIT_FROM, UNDER_PORTRAIT_TO);
  const tucked = tuckedRows(plateView, drawnTop);

  return (
    <Stack id="profile" spacing={1} sx={{ alignItems: "center" }}>
      <Box id="overview-header" sx={headerGrid(tileSide)}>
        {/* Over the plate's tucked top, so a tap there is the portrait's. */}
        <Box sx={PORTRAIT_CELL}>
          <MyDonPortrait ref={portraitBox} answer={myDon} action={portrait} i18n={i18n} />
        </Box>
        <Box sx={{ ...HIROBA_BLOCK, width: 1 }}>
          <Box sx={plateTop(tucked)}>
            <TitlePlate
              ref={plateBox}
              profile={profile}
              answer={plate}
              i18n={i18n}
              action={namePlate}
            />
          </Box>
          <Box sx={{ m: hp(PANEL_MARGIN) }}>
            <ScorePanel
              ref={panelBox}
              panel={profile.panel}
              crowns={profile.crowns}
              change={change}
              answer={panel}
              i18n={i18n}
            />
          </Box>
        </Box>
      </Box>
      {dan !== null && "unreadable" in dan && (
        <Box sx={{ alignSelf: "stretch" }}>
          <ReadFailureAlert
            id="dan-unreadable"
            message={t("profile.danUnreadable")}
            code={dan.code}
            codeId="dan-code"
            i18n={i18n}
          />
        </Box>
      )}
    </Stack>
  );
}

const ART = { width: 1, height: "auto" } as const;

/** The header's shape while the Overview's first read runs: the portrait, the plate and the panel. */
export function OverviewHeaderSkeleton() {
  return (
    <Box aria-hidden sx={headerGrid(tileSideRatio(null, null))}>
      <Box sx={PORTRAIT_CELL}>
        <Skeleton variant="rounded" sx={{ ...ART, aspectRatio: "1" }} />
      </Box>
      <Box sx={{ ...HIROBA_BLOCK, width: 1 }}>
        <Box sx={plateTop(tuckedRows(null, null))}>
          <TitlePlateSkeleton />
        </Box>
        <Box sx={{ m: hp(PANEL_MARGIN) }}>
          <Skeleton variant="rounded" sx={{ ...ART, aspectRatio: 1 / panelHeightRatio(null) }} />
        </Box>
      </Box>
    </Box>
  );
}
