import {
  type Chart,
  lastDays,
  panelCrownsOverTime,
  panelRanksOverTime,
  type ScoreChange,
} from "@abth/core";
import type { Translator } from "@abth/i18n";
import { Box, Stack } from "@mui/material";
import { useMemo, useRef } from "react";

import { HIROBA_BLOCK } from "../pictures/hiroba-px";
import type { PictureLane } from "../pictures/picture-lane";
import { IN_THE_WINDOW, usePicture } from "../pictures/use-picture";
import { MY_DON, MyDonTile } from "../profile/my-don-portrait";
import { DAYS_TO_DRAW, PanelCrownsChart, PanelRanksChart } from "../profile/over-time-charts";
import { PLATE_MAX_PX, TitlePlate } from "../profile/title-plate";
import { localDayOf } from "../shared/local-day";
import type { PictureWant, ProfileView } from "../shared/session-port";
import type { TodaysChange } from "../shared/todays-change/todays-change";
import { SnapshotFrame } from "../snapshots/snapshot-frame";
import { PanelCard } from "./panel-card";
import { ScorePanel, scorePanelWant } from "./score-panel";

const PLATE: PictureWant = { kind: "titlePlate" };
// The latest month alone, so the charts do not stretch with every month played.
const PICTURE_DAYS = 30;
/** About as tall as the plate and the panel beside it. */
const MY_DON_PX = 360;
// As the Overview on a computer, at its largest: My Don beside the plate and the panel.
const HEAD = {
  display: "grid",
  gridTemplateColumns: `${MY_DON_PX}px ${PLATE_MAX_PX}px`,
  columnGap: 4,
  alignItems: "center",
  justifyContent: "center",
} as const;

/** The Overview as a picture to share; from two days on, its crowns and score ranks over time. */
export function ProfileSnapshot({
  profile,
  change,
  charts,
  changes,
  lane,
  i18n,
}: {
  readonly profile: ProfileView;
  /** What each count gained or lost today, as the Overview shows it. */
  readonly change: TodaysChange | null;
  /** The charts Hiroba's score panel counts, which the charts over time are worked back for. */
  readonly charts: readonly Chart[];
  /** Their log, undone day by day from the panel's counts. */
  readonly changes: readonly ScoreChange[];
  readonly lane: PictureLane;
  readonly i18n: Translator;
}) {
  const { t, dateTime } = i18n;
  const plateBox = useRef<HTMLDivElement>(null);
  const portraitBox = useRef<HTMLSpanElement>(null);
  const panelBox = useRef<HTMLDivElement>(null);
  const plate = usePicture(lane, PLATE, plateBox, { ...IN_THE_WINDOW, order: 0 });
  const myDon = usePicture(lane, MY_DON, portraitBox, { ...IN_THE_WINDOW, order: 1 });
  const panel = usePicture(lane, scorePanelWant(profile.panel.countLevel), panelBox, {
    ...IN_THE_WINDOW,
    order: 2,
  });
  const crowns = useMemo(
    () => lastDays(panelCrownsOverTime(profile.crowns, charts, changes, localDayOf), PICTURE_DAYS),
    [profile.crowns, charts, changes],
  );
  const ranks = useMemo(
    () =>
      lastDays(panelRanksOverTime(profile.panel.ranks, charts, changes, localDayOf), PICTURE_DAYS),
    [profile.panel.ranks, charts, changes],
  );
  return (
    <SnapshotFrame
      id="profile-snapshot"
      when={t("profile.fetchedAt", { time: dateTime(profile.fetchedAt) })}
      i18n={i18n}
    >
      <Box sx={HEAD}>
        <Box sx={HIROBA_BLOCK}>
          <MyDonTile id="profile-snapshot-my-don" ref={portraitBox} answer={myDon} i18n={i18n} />
        </Box>
        <Stack spacing={1} sx={{ alignItems: "center" }}>
          <TitlePlate
            id="profile-snapshot-title-plate"
            ref={plateBox}
            profile={profile}
            answer={plate}
            i18n={i18n}
          />
          <ScorePanel
            id="profile-snapshot-score-panel"
            ref={panelBox}
            panel={profile.panel}
            crowns={profile.crowns}
            change={change}
            answer={panel}
            i18n={i18n}
          />
        </Stack>
      </Box>
      <PanelCard
        crowns={profile.crowns}
        ranks={profile.panel.ranks}
        lane={lane}
        toast={undefined}
        i18n={i18n}
        picture={{
          charts:
            crowns.length < DAYS_TO_DRAW
              ? null
              : {
                  ranks: (
                    <PanelRanksChart
                      id="profile-snapshot-ranks-over-time"
                      points={ranks}
                      i18n={i18n}
                    />
                  ),
                  crowns: (
                    <PanelCrownsChart
                      id="profile-snapshot-crowns-over-time"
                      points={crowns}
                      i18n={i18n}
                    />
                  ),
                },
        }}
      />
    </SnapshotFrame>
  );
}
