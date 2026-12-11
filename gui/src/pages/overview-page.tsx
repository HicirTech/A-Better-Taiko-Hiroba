import { Stack } from "@mui/material";

import { panelCharts } from "../know-yourself/known-charts";
import { MedalCard } from "../my-page/medal-card";
import { OverviewHeader } from "../my-page/overview-header";
import { PanelCard } from "../my-page/panel-card";
import { ProfileSnapshot } from "../my-page/profile-snapshot";
import { SnapshotButton } from "../snapshots/snapshot-button";
import { SongSearch } from "../song-search/song-search";
import type { OpenAction } from "../ui/open-button";
import { LoadFailed } from "../ui/read-failure-alert";
import { StatusNote } from "../ui/status-note";
import { MyPageFailure } from "./my-page-failure";
import type { PageData } from "./page";
import { songDetailsOf } from "./page-parts";

const OVERVIEW_SPACING = 3;
const HIDDEN = { display: "none" } as const;

/** My page under the song search, which asks Hiroba nothing, so it stays when my page fails. */
export function OverviewPage({ data }: { readonly data: PageData }) {
  const { screen } = data.session;
  const { catalogue, lane, i18n, touchFirst, toast, navigate, listed, scores } = data;
  const portrait: OpenAction = { open: () => navigate("costume"), byLongPress: touchFirst };
  const namePlate: OpenAction = { open: () => navigate("nameTitle"), byLongPress: touchFirst };
  return (
    <SongSearch
      catalogue={catalogue}
      songDetails={songDetailsOf(data)}
      touchFirst={touchFirst}
      wide={data.wide}
      shownDifficulty={data.shownDifficulty}
      keptSearches={data.keptSearches}
      i18n={i18n}
      onOpen={data.wantSongs}
      onOpenChange={data.onSongSearchOpen}
      end={
        screen.name === "profile" ? (
          <SnapshotButton
            id="overview-share"
            shows="abth-profile"
            share={data.share}
            lane={lane}
            i18n={i18n}
            snapshot={(snapshotLane) => (
              <ProfileSnapshot
                profile={screen.profile}
                change={data.todaysChange}
                charts={
                  listed === null
                    ? []
                    : panelCharts(listed, catalogue.songs, screen.profile.panel.countLevel)
                }
                changes={(scores.view?.scores ?? []).flatMap((score) => score.changes)}
                lane={snapshotLane}
                i18n={i18n}
              />
            )}
          />
        ) : undefined
      }
    >
      {(searching) => (
        <Stack spacing={OVERVIEW_SPACING} sx={searching ? HIDDEN : undefined}>
          {screen.name === "profile" ? (
            <>
              <MyPageFailure data={data} />
              {screen.kept && !data.session.myPageInTheBackground && (
                <StatusNote id="profile-kept">
                  {i18n.t("profile.lastRead", { time: i18n.dateTime(screen.profile.fetchedAt) })}
                </StatusNote>
              )}
              <OverviewHeader
                profile={screen.profile}
                lane={lane}
                i18n={i18n}
                portrait={portrait}
                namePlate={namePlate}
              />
              <PanelCard
                crowns={screen.profile.crowns}
                ranks={screen.profile.panel.ranks}
                change={data.todaysChange}
                lane={lane}
                toast={touchFirst ? toast : undefined}
                i18n={i18n}
              />
              {!screen.kept && <MedalCard medal={screen.profile.medal} lane={lane} i18n={i18n} />}
            </>
          ) : (
            screen.name === "readFailed" && (
              <LoadFailed id="read-failure" failure={screen} codeId="failure-detail" i18n={i18n} />
            )
          )}
        </Stack>
      )}
    </SongSearch>
  );
}
