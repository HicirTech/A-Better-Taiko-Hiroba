import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { isRecord } from "@abth/core";
import { webpOf } from "../encode";
import type { ListedSong } from "./merge-songs";
import type { PoliteFiles } from "./polite-site";

/** Where each borrowed picture came from, by `<song>/<difficulty>`. */
export type PictureSources = Readonly<Record<string, string>>;

/** What became of an address: its picture is kept, or was gone when read, so is not asked again. */
interface AskedPicture {
  readonly from: string;
  readonly kept: boolean;
}

export type PictureIndex = Readonly<Record<string, AskedPicture>>;

export const PICTURES_FOLDER = "pictures";
export const PICTURES_INDEX = "pictures.json";

export const pictureFile = (chart: string): string => `${chart}.webp`;

/** The charts ESE lacks and another site has a picture of; ESE's own chart takes its place. */
export const wantedPictures = (songs: readonly ListedSong[]): PictureSources =>
  Object.fromEntries(
    songs
      .filter(({ left }) => !left)
      .flatMap(({ songNo, charts }) =>
        Object.entries(charts).flatMap(([difficulty, chart]) =>
          chart?.pictureFrom === undefined ? [] : [[`${songNo}/${difficulty}`, chart.pictureFrom]],
        ),
      ),
  );

function indexIn(dir: string): PictureIndex {
  const index = join(dir, PICTURES_INDEX);
  const kept: unknown = existsSync(index) ? JSON.parse(readFileSync(index, "utf8")) : {};
  return isRecord(kept) ? (kept as PictureIndex) : {};
}

/**
 * Brings the kept pictures in line with `wanted`: each new one read once, each no longer wanted
 * deleted. `siteOf` answers null for a site this run leaves alone. Returns a line for each change.
 */
export async function updatePictures(
  dir: string,
  wanted: PictureSources,
  siteOf: (address: string) => PoliteFiles | null,
): Promise<readonly string[]> {
  const kept = indexIn(dir);
  const now: Record<string, AskedPicture> = {};
  const log: string[] = [];
  const fileOf = (chart: string) => join(dir, PICTURES_FOLDER, pictureFile(chart));
  for (const chart of Object.keys(kept).filter((each) => !(each in wanted))) {
    rmSync(fileOf(chart), { force: true });
    log.push(`picture ${chart}: no longer borrowed`);
  }
  for (const [chart, address] of Object.entries(wanted)) {
    const last = kept[chart];
    if (last?.from === address) {
      now[chart] = last;
      continue;
    }
    try {
      const site = siteOf(address);
      if (site === null) {
        throw new Error(`${new URL(address).host} is read by hand`);
      }
      const file = await site.readFile(address);
      if (file === null) {
        rmSync(fileOf(chart), { force: true });
        now[chart] = { from: address, kept: false };
        log.push(`picture ${chart}: gone from ${new URL(address).host}`);
        continue;
      }
      const webp = await webpOf(file);
      if (webp === null) {
        throw new Error("no WebP can hold it");
      }
      mkdirSync(dirname(fileOf(chart)), { recursive: true });
      writeFileSync(fileOf(chart), webp);
      now[chart] = { from: address, kept: true };
      log.push(`picture ${chart}: read from ${new URL(address).host}`);
    } catch (failure) {
      if (last !== undefined) {
        now[chart] = last;
      }
      log.push(`picture ${chart}: ${failure instanceof Error ? failure.message : failure}`);
    }
  }
  writeFileSync(join(dir, PICTURES_INDEX), `${JSON.stringify(now, null, 1)}\n`);
  return log;
}
