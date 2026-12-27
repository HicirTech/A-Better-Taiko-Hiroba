/** ABTH CDN's site from an ESE clone: each chart drawn and counted where it lies, never copied. */

import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { DIFFICULTIES, isDifficulty } from "@abth/core";
import electronPath from "electron";
import { cdnChartPath, cdnDensityPath } from "../../src/shared/song-catalogue/abth-cdn";
import {
  densitiesByDifficulty,
  densityFile,
} from "../../src/shared/song-catalogue/read-chart-density";
import { webpOf } from "./encode";
import { SOURCE_CREDITS } from "./song-list/published-list";
import { workOf } from "./work-list";

/** Read by the site's workflow, which builds again only when ESE or the map of its files moved. */
const MANIFEST_PATH = "manifest.json";
const SONG_LIST_FOLDER = "https://github.com/HicirTech/abth-cdn/tree/main/songs";

/** What a build of ABTH CDN says of itself. */
interface CdnManifest {
  /** ESE's commit the charts were drawn from. */
  readonly ese: string;
  /** The SHA-256 of the map that tied the charts to songs. */
  readonly map: string;
  readonly builtAt: string;
  readonly songs: number;
  readonly charts: number;
  /** Charts whose notes were counted and that have no drawing, as `<song>/<difficulty>`. */
  readonly skipped: readonly string[];
}

const { values } = parseArgs({
  options: {
    ese: { type: "string" },
    map: { type: "string" },
    out: { type: "string" },
    commit: { type: "string" },
  },
});
const { ese, map, out, commit } = values;
if (ese === undefined || map === undefined || out === undefined || commit === undefined) {
  throw new Error("usage: build.ts --ese <clone> --map <map.json> --out <site> --commit <sha>");
}

const mapText = readFileSync(map, "utf8");
const work = workOf(mapText).map((song) => ({
  ...song,
  file: join(ese, song.path),
}));
const found = work.filter(({ file }) => existsSync(file));
console.log(`${work.length} songs in the map, ${found.length} with a chart in the clone`);
if (found.length === 0) {
  throw new Error("no song has a chart: the site would come out empty");
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "densities"), { recursive: true });
let densities = 0;
/** Every chart whose notes were counted, less those drawn. */
const undrawn = new Set<string>();
for (const { songNo, file } of found) {
  const counted = densitiesByDifficulty(new TextDecoder("utf-8").decode(readFileSync(file)));
  for (const difficulty of Object.keys(counted)) {
    undrawn.add(`${songNo}/${difficulty}`);
  }
  if (Object.keys(counted).length > 0) {
    writeFileSync(join(out, cdnDensityPath(songNo)), densityFile(counted));
    densities += 1;
  }
}
console.log(`counted the notes of ${densities} songs`);

const scratch = mkdtempSync(join(tmpdir(), "abth-cdn-"));
try {
  const built = await Bun.build({
    entrypoints: [join(import.meta.dir, "draw-page.ts")],
    target: "browser",
  });
  const bundle = built.outputs[0];
  if (!built.success || bundle === undefined) {
    throw new Error("the drawing page did not build");
  }
  await Bun.write(join(scratch, "bundle.js"), bundle);
  writeFileSync(
    join(scratch, "page.html"),
    '<!doctype html><html><head><meta charset="utf-8"></head><body><script src="bundle.js"></script></body></html>',
  );
  const songs = found.map(({ songNo, file }) => ({ songNo, file }));
  writeFileSync(join(scratch, "work.json"), JSON.stringify({ difficulties: DIFFICULTIES, songs }));
  const pngs = join(scratch, "png");
  const drawing = Bun.spawn(
    [
      String(electronPath),
      join(import.meta.dir, "draw-window.cjs"),
      scratch,
      join(scratch, "work.json"),
      pngs,
      // A runner's chrome-sandbox is no SUID binary, and the page runs only this bundle; Chromium
      // reads the switch before draw-window.cjs runs, so it goes on the command line.
      "--no-sandbox",
    ],
    { stdout: "inherit", stderr: "inherit" },
  );
  if ((await drawing.exited) !== 0) {
    throw new Error("the drawing window failed");
  }

  let charts = 0;
  const drawings = readdirSync(pngs).sort();
  for (const [at, name] of drawings.entries()) {
    const [songNo = "", difficulty = ""] = name.replace(/\.png$/, "").split("-");
    if (!isDifficulty(difficulty)) {
      continue;
    }
    const place = `${at + 1} of ${drawings.length}`;
    const webp = await webpOf(readFileSync(join(pngs, name)));
    if (webp === null) {
      console.log(`left out ${songNo}/${difficulty}, ${place}: no WebP can hold it`);
      continue;
    }
    const target = join(out, cdnChartPath(songNo, difficulty));
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, webp);
    charts += 1;
    undrawn.delete(`${songNo}/${difficulty}`);
    console.log(`kept ${songNo}/${difficulty}.webp, ${place}`);
  }
  const skipped = [...undrawn];
  console.log(`kept ${charts} drawings as WebP, left out: ${skipped.join(", ") || "none"}`);

  const manifest: CdnManifest = {
    ese: commit,
    map: createHash("sha256").update(mapText).digest("hex"),
    builtAt: new Date().toISOString(),
    songs: found.length,
    charts,
    skipped,
  };
  writeFileSync(join(out, MANIFEST_PATH), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(join(out, ".nojekyll"), "");
  writeFileSync(join(out, "index.html"), pageOf(manifest));
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

/** The site's front page: what it holds, where it comes from, and that it keeps no chart file. */
function pageOf(manifest: CdnManifest): string {
  const credits = Object.values(SOURCE_CREDITS)
    .map(({ name, url }) => `<a href="${url}">${name}</a>`)
    .join(", ");
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ABTH CDN</title></head>
<body>
<h1>ABTH CDN</h1>
<p>Chart pictures and note counts for <a href="https://github.com/HicirTech/A-Better-Taiko-Hiroba">A Better Taiko Hiroba</a>, drawn ahead of time from the charts of <a href="https://ese.tjadataba.se/ESE/ESE">ESE</a> (TJADB) with TJA Renderer. No chart file is kept here: only the drawings and the numbers.</p>
<p>Its song list, kept in <a href="${SONG_LIST_FOLDER}">its repository</a>, is merged from ${credits}.</p>
<p>${manifest.charts} drawings of ${manifest.songs} songs, from ESE's commit <code>${manifest.ese}</code>, built ${manifest.builtAt}.</p>
</body>
</html>
`;
}
