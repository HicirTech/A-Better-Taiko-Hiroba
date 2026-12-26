import { isErr } from "@abth/core";

import type { PictureKey, PictureStore } from "../shared/picture-store";
import { checkPng, pngDataUrl } from "../shared/png-answer";
import type { PictureView } from "../shared/session-port";
import type { PictureRequest } from "./picture-requests";

/** One picture by its key, wherever it is kept. */
export const pictureId = (key: PictureKey) => `${key.scope}|${key.player ?? ""}|${key.name}`;

const viewOf = (bytes: Uint8Array, request: PictureRequest): PictureView | null => {
  const checked = checkPng(
    { status: 200, url: request.url, headers: { "content-type": "image/png" }, body: bytes },
    request.rules,
  );
  if (isErr(checked) || checked.value.size === null) {
    return null;
  }
  return { src: pngDataUrl(checked.value.bytes), ...checked.value.size };
};

/** The picture `store` keeps for `request`, or null for none that still passes its checks. */
export async function keptPicture(
  store: PictureStore,
  request: PictureRequest,
): Promise<PictureView | null> {
  try {
    const bytes = await store.get(request.key);
    return bytes === null ? null : viewOf(bytes, request);
  } catch {
    return null;
  }
}
