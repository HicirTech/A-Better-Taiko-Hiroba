import {
  CAPACITOR_PICTURE_LIMITS,
  createHirobaServices,
  loginPageUrl,
  queuePort,
  SESSION_COOKIE_NAME,
} from "../hiroba-session";
import { checkedPort, type HirobaSessionPort } from "../shared/session-port";
import { CAPACITOR_ENDPOINTS, CAPACITOR_SITES } from "./capacitor-sites";
import { capacitorStores } from "./capacitor-stores";
import { withDrawnPortrait } from "./page-portrait";
import { createPageTransport } from "./page-transport";

/** The port inside Hiroba's own page, on the session its browser holds. */
export function createPagePort(): HirobaSessionPort {
  const transport = withDrawnPortrait(
    createPageTransport(CAPACITOR_ENDPOINTS),
    CAPACITOR_ENDPOINTS,
  );
  // Taken as signed in until a read ends at the sign-in page: a page need not see the cookie.
  let signedIn = true;
  const services = createHirobaServices({
    endpoints: CAPACITOR_ENDPOINTS,
    // Each start loads the newest version, so none is looked for.
    sites: { ...CAPACITOR_SITES, updateFeedUrl: undefined },
    platform: "ios",
    now: () => new Date(),
    hiroba: transport,
    external: transport,
    pictureLimits: CAPACITOR_PICTURE_LIMITS,
    stores: capacitorStores(indexedDB),
    signedIn: () => signedIn,
    endSession: () => {
      signedIn = false;
      // biome-ignore lint/suspicious/noDocumentCookie: older Safaris have no Cookie Store.
      document.cookie = `${SESSION_COOKIE_NAME}=; Domain=.${window.location.hostname}; Path=/; Max-Age=0`;
    },
  });
  return checkedPort(
    queuePort(services.pipelines, {
      ...services.verbs,
      isSignedIn: async () => signedIn,
      // Hiroba's own pages take this one's place, so the call never ends.
      signIn: () => {
        window.location.assign(loginPageUrl(CAPACITOR_ENDPOINTS));
        return new Promise(() => undefined);
      },
      cancelSignIn: async () => undefined,
    }),
  );
}
