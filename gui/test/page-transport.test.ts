import { describe, expect, test } from "bun:test";

import { HIROBA_ENDPOINTS } from "../src/hiroba-session";
import { createPageTransport } from "../src/platform/page-transport";
import { CHINESE_NAMES_URL } from "../src/shared/song-catalogue";

const { hirobaOrigin } = HIROBA_ENDPOINTS;
const MY_PAGE = `${hirobaOrigin}/mypage_top.php`;
const SAVE = `${hirobaOrigin}/ajax/change_mydon.php`;

function setUp(...answers: (Response | Error)[]) {
  const asked: { url: string; init: RequestInit }[] = [];
  const transport = createPageTransport(HIROBA_ENDPOINTS, async (url, init) => {
    asked.push({ url, init });
    const answer = answers.shift() ?? new Error("no answer left");
    if (answer instanceof Error) {
      throw answer;
    }
    return answer;
  });
  return { asked, transport };
}

/** What `fetch` gives for a redirect it was told not to follow: neither status nor address. */
function redirectUnseen(): Response {
  const answer = new Response(null);
  Object.defineProperty(answer, "type", { value: "opaqueredirect" });
  return answer;
}

describe("createPageTransport", () => {
  test("lets the browser send Hiroba its session, and names the page a request comes from", async () => {
    const { asked, transport } = setUp(new Response("<p>page</p>"));
    await transport.send({
      method: "GET",
      url: MY_PAGE,
      headers: { Referer: `${hirobaOrigin}/index.php`, Cookie: "x=1", "X-Requested-With": "X" },
    });

    expect(asked[0]?.init).toMatchObject({
      credentials: "include",
      referrer: `${hirobaOrigin}/index.php`,
      headers: { "X-Requested-With": "X" },
    });
  });

  test("tells another site neither the session nor where the question comes from", async () => {
    const { asked, transport } = setUp(new Response("{}"));
    await transport.send({ method: "GET", url: "https://songs.test/all" });

    expect(asked[0]?.init).toMatchObject({
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
  });

  test("asks the Chinese wiki at the address that answers every site", async () => {
    const { asked, transport } = setUp(new Response("{}"));
    await transport.send({ method: "GET", url: CHINESE_NAMES_URL });

    expect(asked[0]?.url).toBe(`${CHINESE_NAMES_URL}&origin=*`);
  });

  test("never sends a redirected post again, and reads my page in its place", async () => {
    const { asked, transport } = setUp(redirectUnseen(), new Response("<p>my page</p>"));
    const sent = await transport.send({ method: "POST", url: SAVE, form: [["color_face", "3"]] });

    expect(asked[0]?.init.redirect).toBe("manual");
    expect(asked.map(({ url, init }) => `${init.method} ${url}`)).toEqual([
      `POST ${SAVE}`,
      `GET ${MY_PAGE}`,
    ]);
    expect(sent.ok && new TextDecoder().decode(sent.value.body)).toBe("<p>my page</p>");
  });

  test("tells a request given up on from one with no answer", async () => {
    const { transport } = setUp(new TypeError("Load failed"), new TypeError("Load failed"));
    const given = await transport.send({ method: "GET", url: MY_PAGE }, AbortSignal.abort());
    const unanswered = await transport.send({ method: "GET", url: MY_PAGE });

    expect(given.ok || given.error.kind).toBe("cancelled");
    expect(unanswered.ok || unanswered.error.kind).toBe("unreachable");
  });
});
