import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ESE_MAPPING_URL } from "../../../src/shared/song-catalogue/catalogue-links";
import { workOf } from "../work-list";
import { type EseSong, eseSongOf } from "./ese-songs";
import type { KeptSource } from "./kept-sources";
import type { PoliteSite } from "./polite-site";
import type { SourceRead } from "./update-sources";

const ESE_REPOSITORY = "https://ese.tjadataba.se/ESE/ESE.git";
const GIT_TIMEOUT_MS = 10 * 60 * 1000;

/** ESE as a git repository: its newest commit, and its chart files, each read in place. */
export interface EseRepository {
  commit(): Promise<string>;
  /** Clones it for as long as `use` runs; `fileOf` answers null for a path it lacks. */
  cloned<Read>(use: (fileOf: (path: string) => string | null) => Read): Promise<Read>;
}

/** The songs OurTaiko's map ties to ESE's files, or null when neither has moved. */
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
  const version = `${await ese.commit()} ${Bun.hash(map).toString(16)}`;
  if (kept?.version === version) {
    return null;
  }
  const before = new Map((kept?.songs ?? []).map((song) => [song.songNo, song]));
  const songs = await ese.cloned((fileOf) =>
    work.flatMap(({ songNo, path }): EseSong[] => {
      const tja = fileOf(path);
      // The map lags behind a file ESE moves: the song keeps what the file last said.
      const song = tja === null ? before.get(songNo) : eseSongOf(songNo, tja);
      return song === undefined ? [] : [song];
    }),
  );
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
      return use((path) => {
        const file = join(folder, path);
        return existsSync(file) ? new TextDecoder().decode(readFileSync(file)) : null;
      });
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  },
};
