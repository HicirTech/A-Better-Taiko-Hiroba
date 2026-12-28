import { ranksOverTime, type ScoreChange } from "@abth/core";
import { useMemo } from "react";
import {
  type RankCounts,
  RanksOverTimeChart,
  shareFormat,
  triedOf,
} from "../profile/over-time-charts";
import { RANK_SEGMENTS, type RankSegment } from "../profile/segments";
import { localDayOf } from "../shared/local-day";
import type { KnownChart } from "./known-charts";
import { middleRank } from "./ladder";
import { OverTimeCard } from "./over-time-card";
import type { PageParts } from "./page-parts";

/** The share of the tried charts at `rank` or better, from 0 to 1. */
function shareFrom(counts: RankCounts, rank: RankSegment): number {
  const total = triedOf(counts);
  const better = RANK_SEGMENTS.slice(RANK_SEGMENTS.indexOf(rank));
  return total === 0 ? 0 : better.reduce((sum, one) => sum + counts[one], 0) / total;
}

/** Each score rank's share of the tried charts over time. */
export function RanksOverTimeItem({
  charts,
  changes,
  parts,
  opened = false,
}: {
  readonly charts: readonly KnownChart[];
  readonly changes: readonly ScoreChange[];
  readonly parts: PageParts;
  /** Held open, as a story of it does. */
  readonly opened?: boolean;
}) {
  const { i18n } = parts;
  const { t, date, locale } = i18n;
  const points = useMemo(() => ranksOverTime(charts, changes, localDayOf), [charts, changes]);
  const percent = shareFormat(locale);
  const first = points[0];
  const last = points.at(-1);
  const middle = middleRank(charts);
  return (
    <OverTimeCard
      id="know-ranks-over-time"
      opened={opened}
      title={t("know.ranksOverTime")}
      summary={
        first === undefined || last === undefined || points.length < 2
          ? t("know.ranksNoChange")
          : !isRank(middle)
            ? t("know.ranks.middleNone")
            : t("know.ranksSince", {
                rank: t(`scoreRank.${middle}`),
                from: percent.format(shareFrom(first.value, middle)),
                to: percent.format(shareFrom(last.value, middle)),
                date: date(first.at),
              })
      }
      readings={points.length}
      i18n={i18n}
      chart={() => <RanksOverTimeChart id="know-ranks-over-time" points={points} parts={parts} />}
    />
  );
}

function isRank(rank: RankSegment | null): rank is Exclude<RankSegment, "none"> {
  return rank !== null && rank !== "none";
}
