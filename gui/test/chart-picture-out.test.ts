import { expect, test } from "bun:test";

import {
  chartPictureName,
  heldPicture,
  pictureFileName,
  waysFor,
} from "../src/songs/chart-picture-out";

const BYTES = Uint8Array.from([82, 73, 70, 70, 0, 255, 128, 1]);
const viewOf = (format: string) => ({
  src: `data:image/${format};base64,${btoa(String.fromCharCode(...BYTES))}`,
  width: 4,
  height: 2,
});

test("a chart picture is named for its song and chart", () => {
  expect(chartPictureName({ songNo: "1005", difficulty: "oni", branched: false })).toBe(
    "abth-chart-1005-oni",
  );
});

test("a branched chart's name says so, and a second picture of a chart is numbered", () => {
  expect(chartPictureName({ songNo: "1005", difficulty: "ura", branched: true })).toBe(
    "abth-chart-1005-ura-branched",
  );
  expect(chartPictureName({ songNo: "1005", difficulty: "oni", branched: false, n: 2 })).toBe(
    "abth-chart-1005-oni-2",
  );
  expect(chartPictureName({ songNo: "1005", difficulty: "oni", branched: true, n: 1 })).toBe(
    "abth-chart-1005-oni-branched-1",
  );
});

test("a picture's file ends in its own format's extension", () => {
  expect(pictureFileName("abth-chart-1005-oni", "webp")).toBe("abth-chart-1005-oni.webp");
  expect(pictureFileName("abth-chart-1005-oni", "png")).toBe("abth-chart-1005-oni.png");
  expect(pictureFileName("abth-chart-1005-oni", "jpeg")).toBe("abth-chart-1005-oni.jpg");
  expect(pictureFileName("abth-chart-1005-oni", "gif")).toBe("abth-chart-1005-oni.gif");
});

test("a held picture is the bytes of its address, in the format it names", () => {
  const held = heldPicture(viewOf("webp"));
  expect(held?.bytes()).toEqual(BYTES);
  expect(held?.format).toBe("webp");
  expect(heldPicture(viewOf("jpeg"))?.format).toBe("jpeg");
});

test("an address that is no picture held by the app has no bytes", () => {
  expect(heldPicture({ src: "https://example.invalid/a.png", width: 1, height: 1 })).toBeNull();
  expect(heldPicture(viewOf("svg+xml"))).toBeNull();
});

test("a computer offers the clipboard for a PNG alone, and a phone offers what it has", () => {
  expect(waysFor(["copy", "save"], "png")).toEqual(["copy", "save"]);
  expect(waysFor(["copy", "save"], "webp")).toEqual(["save"]);
  expect(waysFor(["copy", "save"], "jpeg")).toEqual(["save"]);
  expect(waysFor(["share", "save"], "webp")).toEqual(["share", "save"]);
  expect(waysFor(["share"], "gif")).toEqual(["share"]);
});
