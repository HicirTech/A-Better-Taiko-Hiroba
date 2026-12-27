import { sniffPicture } from "../shared/song-catalogue/sniff-picture";
import type { PictureWay, SystemShare } from "./system-share";

/** Long enough for the browser to have taken the file it downloads. */
const DOWNLOAD_BEGUN_MS = 10_000;

type Hand = (file: File) => Promise<"done" | "dismissed">;

const HANDS: Readonly<Record<PictureWay, Hand>> = { share, copy, save };

/** A phone's share sheet, which saves too; a computer's clipboard and downloads. */
export const pageShare = (touchFirst: boolean): SystemShare => ({
  ways: touchFirst ? ["share"] : ["copy", "save"],
  hand: (way, picture, name) =>
    HANDS[way](
      new File([new Uint8Array(picture)], name, {
        type: `image/${sniffPicture(picture)?.format ?? "png"}`,
      }),
    ),
});

async function share(file: File): Promise<"done" | "dismissed"> {
  try {
    await navigator.share({ files: [file] });
    return "done";
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      return "dismissed";
    }
    throw error;
  }
}

async function copy(file: File): Promise<"done"> {
  await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
  return "done";
}

async function save(file: File): Promise<"done"> {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), DOWNLOAD_BEGUN_MS);
  return "done";
}
