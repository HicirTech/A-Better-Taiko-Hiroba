import { type KeptSources, linesOf } from "./kept-sources";
import type { MergedSongs, SourceId } from "./merge-songs";

/** Bumped when the list's shape changes, so a reader can tell one it does not know. */
const LIST_VERSION = 1;

/** Each source's name and address, as the list and ABTH CDN's front page credit it. */
export const SOURCE_CREDITS: Readonly<
  Record<SourceId, { readonly name: string; readonly url: string }>
> = {
  wikiwiki: { name: "太鼓の達人 譜面とかWiki", url: "https://wikiwiki.jp/taiko-fumen/" },
  official: {
    name: "太鼓の達人 収録曲リスト",
    url: "https://taiko.namco-ch.net/taiko/en/songlist/",
  },
  ourtaiko: { name: "OurTaiko", url: "https://github.com/OurTaiko/OurTaikoWiki" },
  ese: { name: "ESE (TJADB)", url: "https://ese.tjadataba.se/ESE/ESE" },
  taikoWiki: { name: "taiko.wiki", url: "https://taiko.wiki/" },
};

const SOURCE_IDS = Object.keys(SOURCE_CREDITS) as SourceId[];

/** The published list's text: what it is made of, then one song a line. */
export function listText(merged: MergedSongs, kept: Required<KeptSources>, now: Date): string {
  const sources = Object.fromEntries(
    SOURCE_IDS.map((id) => [id, { ...SOURCE_CREDITS[id], readAt: kept[id].readAt }]),
  );
  return `{"version":${LIST_VERSION},"builtAt":${JSON.stringify(now.toISOString())},"sources":${JSON.stringify(sources)},"songs":${linesOf(merged.songs)}}\n`;
}

/** ESE's file for each song, in the shape of OurTaiko's map, for the job that draws the charts. */
export const chartFilesText = ({ chartFiles }: MergedSongs): string =>
  `${JSON.stringify(chartFiles, null, 1)}\n`;

/** What a person should look at: how the sources did, whom they lost, and where they differ. */
export function reportText(merged: MergedSongs, log: readonly string[]): string {
  const { unmatchedOfficial, disagreements, doubtfulCharts } = merged;
  return `{"sources":${linesOf(log)},"unmatchedOfficial":${linesOf(unmatchedOfficial)},"doubtfulCharts":${linesOf(doubtfulCharts)},"disagreements":${linesOf(disagreements)}}\n`;
}
