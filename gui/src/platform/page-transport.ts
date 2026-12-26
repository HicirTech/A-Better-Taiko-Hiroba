import { err, ok, type Transport, type TransportFailure } from "@abth/core";

import { encodeForm, FORM_CONTENT_TYPE, type HirobaEndpoints, myPageUrl } from "../hiroba-session";
import { CHINESE_NAMES_URL } from "../shared/song-catalogue";

const TIMEOUT_MS = 20_000;
/** The browser writes these itself; the referer is told to `fetch` apart from the headers. */
const OWN_HEADERS: ReadonlySet<string> = new Set([
  "cookie",
  "user-agent",
  "content-type",
  "referer",
]);
const CHINESE_WIKI = new URL(CHINESE_NAMES_URL).host;

/** The Chinese wiki answers another site's page only at an address that lets every site ask. */
const askable = (url: string) => (new URL(url).host === CHINESE_WIKI ? `${url}&origin=*` : url);

/** The page's own `fetch`, inside Hiroba's page: the browser sends the session, to Hiroba alone. */
export function createPageTransport(
  endpoints: HirobaEndpoints,
  fetchFromPage: (url: string, init: RequestInit) => Promise<Response> = (url, init) =>
    fetch(url, init),
): Transport {
  const transport: Transport = {
    async send(request, signal) {
      const failure = (kind: TransportFailure["kind"]) => err({ kind, url: request.url });
      const timeout = AbortSignal.timeout(TIMEOUT_MS);
      const onHiroba = request.url.startsWith(`${endpoints.hirobaOrigin}/`);
      const headers: Record<string, string> = {};
      let referrer = "about:client";
      for (const [name, value] of Object.entries(request.headers ?? {})) {
        if (name.toLowerCase() === "referer") {
          referrer = value;
        }
        if (!OWN_HEADERS.has(name.toLowerCase())) {
          headers[name] = value;
        }
      }
      try {
        const answer = await fetchFromPage(onHiroba ? request.url : askable(request.url), {
          method: request.method,
          headers,
          cache: "no-store",
          signal: signal === undefined ? timeout : AbortSignal.any([signal, timeout]),
          ...(onHiroba
            ? { credentials: "include", referrer, referrerPolicy: "unsafe-url" }
            : { credentials: "omit", referrerPolicy: "no-referrer" }),
          ...(request.method === "POST" && {
            headers: { ...headers, "Content-Type": FORM_CONTENT_TYPE },
            body: encodeForm(request.form),
            // A page cannot tell a 302 from a 307, which would post again: neither is followed.
            redirect: "manual",
          }),
        });
        if (answer.type === "opaqueredirect") {
          return transport.send({ method: "GET", url: myPageUrl(endpoints) }, signal);
        }
        return ok({
          status: answer.status,
          url: answer.url,
          headers: Object.fromEntries(answer.headers),
          body: new Uint8Array(await answer.arrayBuffer()),
        });
      } catch {
        return failure(
          timeout.aborted ? "timedOut" : signal?.aborted ? "cancelled" : "unreachable",
        );
      }
    },
  };
  return transport;
}
