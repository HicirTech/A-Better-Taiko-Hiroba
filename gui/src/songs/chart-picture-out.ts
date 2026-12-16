import type { Difficulty } from "@abth/core";

import type { PictureWay } from "../platform/system-share";
import type { PictureView } from "../shared/session-port";
import type { PictureFormat } from "../shared/song-catalogue/sniff-picture";

const DATA_URL = /^data:image\/(png|jpeg|webp|gif);base64,/;

/** A chart picture as the app holds it: its bytes, never encoded again, and its format. */
interface HeldPicture {
  /** Decoded as they are asked for, not as the viewer draws: a picture can hold megabytes. */
  readonly bytes: () => Uint8Array;
  readonly format: PictureFormat;
}

/** The bytes and format a picture's `data:` address holds; null for any other address. */
export function heldPicture(picture: PictureView): HeldPicture | null {
  const { src } = picture;
  const [head, format] = DATA_URL.exec(src) ?? [];
  return head === undefined
    ? null
    : {
        bytes: () => Uint8Array.from(atob(src.slice(head.length)), (char) => char.charCodeAt(0)),
        format: format as PictureFormat,
      };
}

/** The shell's ways a picture in `format` can go out by: the clipboard holds a PNG alone. */
export const waysFor = (ways: readonly PictureWay[], format: PictureFormat): PictureWay[] =>
  ways.filter((way) => way !== "copy" || format === "png");

const EXTENSION: Readonly<Record<PictureFormat, string>> = {
  png: "png",
  jpeg: "jpg",
  webp: "webp",
  gif: "gif",
};

/** A file's name for a picture in `format`, as its own bytes show it: `abth-chart-1005-oni.webp`. */
export const pictureFileName = (name: string, format: PictureFormat): string =>
  `${name}.${EXTENSION[format]}`;

/** A chart picture's name: `abth-chart-1005-oni`, `-branched` for branches, `-2` for a second. */
export function chartPictureName(chart: {
  readonly songNo: string;
  readonly difficulty: Difficulty;
  readonly branched: boolean;
  /** Which of several pictures of the chart, counted from one; none where it has one. */
  readonly n?: number | undefined;
}): string {
  const { songNo, difficulty, branched, n } = chart;
  return ["abth-chart", songNo, difficulty, branched && "branched", n]
    .filter((part) => part !== false && part !== undefined)
    .join("-");
}
