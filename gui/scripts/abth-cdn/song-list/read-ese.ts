import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { DIFFICULTIES } from "@abth/core";
import { ESE_MAPPING_URL } from "../../../src/shared/song-catalogue/catalogue-links";
import { workOf } from "../work-list";
import { type EseSong, eseSongOf } from "./ese-songs";
import type { KeptSource } from "./kept-sources";
import type { PoliteSite } from "./polite-site";
import type { SourceRead } from "./update-sources";

const ESE_REPOSITORY = "https://ese.tjadataba.se/ESE/ESE.git";
const GIT_TIMEOUT_MS = 10 * 60 * 1000;
/** Raised when what is kept of a file changes, so the files are read again. */
const KEPT_SHAPE = 2;

/** ESE as a git repository: its newest commit, and its chart files, each read in place. */
export interface EseRepository {
  commit(): Promise<string>;
  /** Clones it for as long as `use` runs. */
  cloned<Read>(use: (files: EseFiles) => Read): Promise<Read>;
}

/** The chart files of a clone. */
export interface EseFiles {
  readonly paths: readonly string[];
  /** A file's text, or null for a path the clone lacks. */
  textOf(path: string): string | null;
}

const hasChart = ({ levels }: EseSong): boolean =>
  DIFFICULTIES.some((difficulty) => levels[difficulty] !== null);

export const isCurrentEse = ({ version }: KeptSource<"ese">): boolean =>
  version?.endsWith(` ${KEPT_SHAPE}`) ?? false;

/** Every song file of ESE, those OurTaiko's map names under their numbers; null when neither moved. */
export async function readEseSongs(
  ourtaiko: PoliteSite,
  ese: EseRepository,
  kept: KeptSource<"ese"> | undefined,
): Promise<SourceRead<"ese"> | null> {
  const map = await ourtaiko.read(ESE_MAPPING_URL);
  const work = workOf(map);
  if (work.length === 0) {
    throw new Error("OurTaiko's map names no chart");
  }
  const version = `${await ese.commit()} ${Bun.hash(map).toString(16)} ${KEPT_SHAPE}`;
  if (kept?.version === version) {
    return null;
  }
  const before = new Map((kept?.songs ?? []).map((song) => [song.songNo, song]));
  const named = new Set(work.map(({ path }) => path));
  const songs = await ese.cloned(({ paths, textOf }) => {
    const numbered = work.flatMap(({ songNo, path }): EseSong[] => {
      const tja = textOf(path);
      if (tja !== null) {
        return [eseSongOf(songNo, path, tja)];
      }
      // The map lags behind a file ESE moves: the song keeps what the file last said.
      const last = before.get(songNo);
      return last === undefined ? [] : [{ ...last, path: null }];
    });
    const unnamed = paths
      .filter((path) => !named.has(path))
      .map((path) => eseSongOf(null, path, textOf(path) ?? ""))
      .filter(hasChart);
    return [...numbered, ...unnamed];
  });
  return { songs, version };
}

async function git(args: readonly string[]): Promise<string> {
  const run = Bun.spawn(["git", ...args], {
    env: { ...process.env, GIT_LFS_SKIP_SMUDGE: "1" },
    stdout: "pipe",
    stderr: "pipe",
    timeout: GIT_TIMEOUT_MS,
  });
  const [out, error, code] = await Promise.all([
    new Response(run.stdout).text(),
    new Response(run.stderr).text(),
    run.exited,
  ]);
  if (code !== 0) {
    throw new Error(`git ${args[0]} failed: ${error.trim()}`);
  }
  return out;
}

export const REAL_ESE: EseRepository = {
  async commit() {
    const sha = (await git(["ls-remote", ESE_REPOSITORY, "refs/heads/master"])).split(/\s/)[0];
    if (!sha) {
      throw new Error("ESE named no commit");
    }
    return sha;
  },
  async cloned(use) {
    const folder = mkdtempSync(join(tmpdir(), "abth-ese-"));
    try {
      await git(["clone", "--quiet", "--depth", "1", "-b", "master", ESE_REPOSITORY, folder]);
      return use({
        paths: readdirSync(folder, { recursive: true, encoding: "utf8" })
          .filter((path) => /\.tja$/i.test(path))
          .map((path) => path.split(sep).join("/"))
          .sort(),
        textOf(path) {
          const file = join(folder, path);
          return existsSync(file) ? new TextDecoder().decode(readFileSync(file)) : null;
        },
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  },
};
