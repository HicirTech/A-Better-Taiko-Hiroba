/** ABTH CDN's song list: each source read when it is due, kept, and merged into one list. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { updatePictures, wantedPictures } from "./song-list/borrowed-pictures";
import { type KeptSource, type KeptSources, keptIn, keptText } from "./song-list/kept-sources";
import { mergeSongs, type SourceId } from "./song-list/merge-songs";
import { OFFICIAL_ORIGIN, readOfficialSongs } from "./song-list/official-songs";
import { OURTAIKO_ORIGIN, readChinaSongs } from "./song-list/ourtaiko-songs";
import { createPoliteSite, REAL_PARTS } from "./song-list/polite-site";
import { chartFilesText, listText, reportText } from "./song-list/published-list";
import { isCurrentEse, REAL_ESE, readEseSongs } from "./song-list/read-ese";
import { newsForTable, readTable } from "./song-list/read-table";
import {
  isCurrentTaikoWiki,
  readTaikoWikiSongs,
  TAIKO_WIKI_ORIGIN,
  TAIKO_WIKI_PICTURES_ORIGIN,
  WIKIWIKI_PICTURES_ORIGIN,
} from "./song-list/taiko-wiki-songs";
import { DAILY_MS, notAsked, type SourceReaders, updateSources } from "./song-list/update-sources";
import { WIKIWIKI_ORIGIN } from "./song-list/wikiwiki-songs";

// wikiwiki asks for a robot check after some twenty pages three seconds apart.
const WIKIWIKI_GAP_MS = 60_000;
const GAP_MS = 10_000;

const { values } = parseArgs({
  options: {
    dir: { type: "string" },
    // wikiwiki does not answer a runner: this reads it by hand, and it alone.
    wikiwiki: { type: "boolean", default: false },
  },
});
const { dir, wikiwiki: byHand } = values;
if (dir === undefined) {
  throw new Error("usage: song-list.ts --dir <folder of the list and its sources> [--wikiwiki]");
}

const pathOf = (id: SourceId): string => join(dir, "sources", `${id}.json`);

function keptOf<Id extends SourceId>(id: Id): { readonly [Each in Id]?: KeptSource<Each> } {
  const kept = existsSync(pathOf(id)) ? keptIn<Id>(readFileSync(pathOf(id), "utf8")) : null;
  return (kept === null ? {} : { [id]: kept }) as { readonly [Each in Id]?: KeptSource<Each> };
}

const isComplete = (kept: KeptSources): kept is Required<KeptSources> =>
  Object.values(kept).length === Object.keys(readers).length;

const now = new Date();
// Loaded only for the run by hand, as Electron downloads its browser where it has none.
const browser = byHand
  ? (await import("./song-list/browser-parts")).createBrowserParts()
  : undefined;
const wikiwiki = createPoliteSite(WIKIWIKI_ORIGIN, WIKIWIKI_GAP_MS, browser ?? REAL_PARTS);
const official = createPoliteSite(OFFICIAL_ORIGIN, GAP_MS, REAL_PARTS);
const ourtaiko = createPoliteSite(OURTAIKO_ORIGIN, GAP_MS, REAL_PARTS);
const taikoWiki = createPoliteSite(TAIKO_WIKI_ORIGIN, GAP_MS, REAL_PARTS);
const read: SourceReaders = {
  wikiwiki: {
    // Whoever runs it decides when; it still asks for nothing unless a song has come or gone.
    everyMs: 0,
    read: (kept: KeptSource<"wikiwiki"> | undefined, others: KeptSources) =>
      readTable(wikiwiki, kept, others, now),
  },
  official: {
    everyMs: DAILY_MS,
    read: async () => ({ songs: await readOfficialSongs(official), version: null }),
  },
  ourtaiko: {
    everyMs: DAILY_MS,
    read: async () => ({ songs: await readChinaSongs(ourtaiko), version: null }),
  },
  ese: {
    everyMs: DAILY_MS,
    isCurrent: isCurrentEse,
    read: (kept: KeptSource<"ese"> | undefined) => readEseSongs(ourtaiko, REAL_ESE, kept),
  },
  taikoWiki: {
    everyMs: DAILY_MS,
    isCurrent: isCurrentTaikoWiki,
    read: (kept: KeptSource<"taikoWiki"> | undefined) => readTaikoWikiSongs(taikoWiki, kept),
  },
};

const none = notAsked;
const readers: SourceReaders = byHand
  ? { ...read, official: none(), ourtaiko: none(), ese: none(), taikoWiki: none() }
  : { ...read, wikiwiki: none() };
const { kept, log } = await updateSources(
  readers,
  {
    ...keptOf("wikiwiki"),
    ...keptOf("official"),
    ...keptOf("ourtaiko"),
    ...keptOf("ese"),
    ...keptOf("taikoWiki"),
  },
  now,
).finally(() => browser?.close());
const news = byHand ? null : newsForTable(kept, now);
const report = news === null ? log : [...log, news];
console.log(report.join("\n"));
mkdirSync(join(dir, "sources"), { recursive: true });
for (const [id, source] of Object.entries(kept)) {
  writeFileSync(pathOf(id as SourceId), keptText(source));
}

if (isComplete(kept)) {
  const merged = mergeSongs(
    {
      wikiwiki: kept.wikiwiki.songs,
      official: kept.official.songs,
      ourtaiko: kept.ourtaiko.songs,
      ese: kept.ese.songs,
      taikoWiki: kept.taikoWiki.songs,
    },
    now,
  );
  writeFileSync(join(dir, "songs.json"), listText(merged, kept, now));
  writeFileSync(join(dir, "ese-charts.json"), chartFilesText(merged));
  // wikiwiki's pictures, like its pages, are read only in the run by hand.
  const pictures = byHand
    ? createPoliteSite(WIKIWIKI_PICTURES_ORIGIN, WIKIWIKI_GAP_MS, REAL_PARTS)
    : createPoliteSite(TAIKO_WIKI_PICTURES_ORIGIN, GAP_MS, REAL_PARTS);
  const read = byHand ? WIKIWIKI_PICTURES_ORIGIN : TAIKO_WIKI_PICTURES_ORIGIN;
  const pictureLog = await updatePictures(dir, wantedPictures(merged.songs), (address) =>
    new URL(address).origin === read ? pictures : null,
  );
  console.log(pictureLog.join("\n"));
  writeFileSync(join(dir, "report.json"), reportText(merged, [...report, ...pictureLog]));
  for (const { songNo, title, why } of merged.doubtfulCharts) {
    console.log(`#${songNo} ${title} stays untied to ESE: ${why}`);
  }
  console.log(
    `${merged.songs.length} songs, ${merged.unmatchedOfficial.length} official titles unmatched, ${merged.disagreements.length} disagreements`,
  );
} else {
  console.log("no list yet: a source has never been read");
}
