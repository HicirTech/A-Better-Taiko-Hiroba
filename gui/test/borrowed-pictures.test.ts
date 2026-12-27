import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

import { updatePictures } from "../scripts/abth-cdn/song-list/borrowed-pictures";

const HERE = "https://here.example/a.png";
const png = await sharp({
  create: { width: 8, height: 8, channels: 3, background: { r: 220, g: 60, b: 50 } },
})
  .png()
  .toBuffer();

let dir = "";
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "abth-pictures-"));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const indexNow = () => JSON.parse(readFileSync(join(dir, "pictures.json"), "utf8"));
const isKept = (chart: string) => existsSync(join(dir, "pictures", `${chart}.webp`));
function siteGiving(answer: () => Promise<Uint8Array | null>) {
  const asked: string[] = [];
  const readFile = (url: string) => {
    asked.push(url);
    return answer();
  };
  return { asked, siteOf: () => ({ readFile }) };
}

describe("updatePictures", () => {
  test("reads a picture once, and deletes it when ESE has the chart", async () => {
    const { asked, siteOf } = siteGiving(async () => png);

    await updatePictures(dir, { "5/oni": HERE }, siteOf);
    await updatePictures(dir, { "5/oni": HERE }, siteOf);

    expect(asked).toEqual([HERE]);
    expect(indexNow()).toEqual({ "5/oni": { from: HERE, kept: true } });
    expect(isKept("5/oni")).toBe(true);

    await updatePictures(dir, {}, siteOf);

    expect(indexNow()).toEqual({});
    expect(isKept("5/oni")).toBe(false);
  });

  test("keeps the picture it has when a newer one does not come", async () => {
    await updatePictures(dir, { "5/oni": HERE }, siteGiving(async () => png).siteOf);
    const refusing = siteGiving(() => Promise.reject(new Error("answered 429")));

    const log = await updatePictures(dir, { "5/oni": `${HERE}?new` }, refusing.siteOf);

    expect(indexNow()).toEqual({ "5/oni": { from: HERE, kept: true } });
    expect(log.join()).toContain("429");
  });

  test("asks no more for a picture that is gone, until its address changes", async () => {
    const { asked, siteOf } = siteGiving(async () => null);

    await updatePictures(dir, { "5/oni": HERE }, siteOf);
    await updatePictures(dir, { "5/oni": HERE }, siteOf);

    expect(asked).toEqual([HERE]);
    expect(indexNow()).toEqual({ "5/oni": { from: HERE, kept: false } });

    await updatePictures(dir, { "5/oni": `${HERE}?new` }, siteOf);

    expect(asked).toHaveLength(2);
  });

  test("leaves a picture of another run's site for that run", async () => {
    const log = await updatePictures(dir, { "5/oni": HERE }, () => null);

    expect(indexNow()).toEqual({});
    expect(log.join()).toContain("by hand");
  });
});
