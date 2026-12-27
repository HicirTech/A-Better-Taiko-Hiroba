import { err, isErr, ok, type Transport } from "@abth/core";

import { type HirobaEndpoints, openCostumeEditor } from "../hiroba-session";
import { previewUrl } from "../hiroba-session/preview-costume";

/** The portrait's host lets no page read it: Hiroba's own compositor draws what is worn instead. */
// TODO(issue 235): read the editor in the pipeline, as reading it here voids an open editor's token.
export function withDrawnPortrait(transport: Transport, endpoints: HirobaEndpoints): Transport {
  const { hirobaOrigin, imgOrigin } = endpoints;
  return {
    async send(request, signal) {
      if (imgOrigin === null || !request.url.startsWith(`${imgOrigin}/`)) {
        return transport.send(request, signal);
      }
      const editor = await openCostumeEditor(transport, endpoints);
      if (isErr(editor)) {
        return err({ kind: "unreachable", url: request.url });
      }
      const drawn = await transport.send(
        {
          method: "GET",
          url: previewUrl(endpoints, editor.value.state),
          headers: { Referer: `${hirobaOrigin}/mypage_kisekae.php` },
        },
        signal,
      );
      // The picture reader checks an answer against the address it asked.
      return isErr(drawn) ? drawn : ok({ ...drawn.value, url: request.url });
    },
  };
}
