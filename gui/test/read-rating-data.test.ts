import { describe, expect, test } from "bun:test";
import {
  err,
  ok,
  type Result,
  type Transport,
  type TransportFailure,
  type TransportRequest,
  type TransportResponse,
} from "@abth/core";
import { keepRatingData, loadRatingData } from "../src/rating/rating-data-cache";
import { RATING_DATA_URL } from "../src/shared/rating-data/rating-links";
import {
  ratingDataOf,
  readRatingData,
  withKeptCharts,
} from "../src/shared/rating-data/read-rating-data";
import type { SongCatalogueFailure } from "../src/shared/song-catalogue";
import { memoryStorage, refusing } from "./storage-fakes";

const CHART = {
  constant: 9.8,
  totalNotes: 765,
  rollSeconds: 8.08,
  balloonCount: 6,
  composite: 28.16,
  avgDensity: 40.99,
  instDensity: 66.98,
  separation: 14.53,
  bpmChange: 3.22,
  hsChange: 38.33,
};
const ANSWER = JSON.stringify([{ id: 817, title: "a", constants: { oni: CHART } }]);
const V2_ANSWER = JSON.stringify({
  "817": {
    hard: {
      sub_constant_1: 3.1,
      main_constant: 3.2,
      sub_constant_2: 2,
      stamina: 2.7,
      handspeed: 4.6,
      burst: 4,
      complex: 0.7,
      rhythm: 1.1,
      totalNotes: 501,
    },
  },
});
const FEED = RATING_DATA_URL.ourtaikoV1;
const SENT_AT = 1_780_000_000_000;

function answering(status: number, body: string) {
  const asked: { request: TransportRequest; signal: AbortSignal | undefined }[] = [];
  const transport: Transport = {
    send: async (request, signal) => {
      asked.push({ request, signal });
      return ok({ status, url: request.url, headers: {}, body: new TextEncoder().encode(body) });
    },
  };
  return { asked, transport };
}

describe("readRatingData", () => {
  test("sends nothing and says so when there is no address", async () => {
    const { asked, transport } = answering(200, ANSWER);
    expect(await readRatingData(transport, "ourtaikoV1", undefined, () => SENT_AT)).toEqual(
      err({ code: "notConfigured" }),
    );
    expect(asked).toEqual([]);
  });

  test("reads the data with one GET, under a timeout, and keeps its text", async () => {
    const { asked, transport } = answering(200, ANSWER);
    expect(await readRatingData(transport, "ourtaikoV1", FEED, () => SENT_AT)).toEqual(
      ok({ text: ANSWER, sentAt: SENT_AT }),
    );
    expect(asked.map(({ request }) => request)).toEqual([{ method: "GET", url: FEED }]);
    expect(asked[0]?.signal?.aborted).toBe(false);
  });

  test("takes an answer only in the shape of the system it reads", async () => {
    const v2 = answering(200, V2_ANSWER).transport;
    expect(
      await readRatingData(v2, "ourtaikoV2", RATING_DATA_URL.ourtaikoV2, () => SENT_AT),
    ).toEqual(ok({ text: V2_ANSWER, sentAt: SENT_AT }));
    expect(await readRatingData(v2, "ourtaikoV1", FEED)).toEqual(err({ code: "badAnswer" }));
    const v1 = answering(200, ANSWER).transport;
    expect(await readRatingData(v1, "ourtaikoV2", RATING_DATA_URL.ourtaikoV2)).toEqual(
      err({ code: "badAnswer" }),
    );
  });

  type FailureCase = [kind: TransportFailure["kind"], code: SongCatalogueFailure["code"]];
  test.each<FailureCase>([
    ["unreachable", "unreachable"],
    ["timedOut", "timedOut"],
    ["cancelled", "timedOut"],
  ])("answers %s as the code %s", async (kind, code) => {
    const transport: Transport = { send: async (request) => err({ kind, url: request.url }) };
    expect(await readRatingData(transport, "ourtaikoV1", FEED)).toEqual(err({ code }));
  });

  test.each([404, 500, 304])("answers badAnswer to the status %d", async (status) => {
    const { transport } = answering(status, ANSWER);
    expect(await readRatingData(transport, "ourtaikoV1", FEED)).toEqual(err({ code: "badAnswer" }));
  });

  test.each(["<html>Not found</html>", "{}", "[]", "", '[{"id":1,"constants":{}}]'])(
    "answers badAnswer to %p, which holds no song",
    async (body) => {
      const { transport } = answering(200, body);
      expect(await readRatingData(transport, "ourtaikoV1", FEED)).toEqual(
        err({ code: "badAnswer" }),
      );
    },
  );
});

type Answer = Result<TransportResponse, TransportFailure>;

describe("readRatingData with ABTH CDN's supplement", () => {
  const SUPPLEMENT_URL = "https://cdn.example.test/ourtaiko-v1-supplement.json";
  const SUPPLEMENT = JSON.stringify({
    songs: [{ id: 1531, title: "b", constants: { oni: { ...CHART, totalNotes: 600 } } }],
  });

  function byAddress(answers: Record<string, Answer>) {
    const asked: string[] = [];
    const transport: Transport = {
      send: async (request) => {
        asked.push(request.url);
        return answers[request.url] ?? err({ kind: "unreachable", url: request.url } as const);
      },
    };
    return { asked, transport };
  }
  const body = (status: number, text: string): Answer =>
    ok({ status, url: "", headers: {}, body: new TextEncoder().encode(text) });
  const read = (transport: Transport, supplementUrl: string | undefined) =>
    readRatingData(transport, "ourtaikoV1", FEED, () => SENT_AT, supplementUrl);

  test("keeps the feed with the charts the supplement adds, at OurTaiko's time", async () => {
    const { asked, transport } = byAddress({
      [FEED]: body(200, ANSWER),
      [SUPPLEMENT_URL]: body(200, SUPPLEMENT),
    });
    const result = await read(transport, SUPPLEMENT_URL);
    expect(asked.sort()).toEqual([FEED, SUPPLEMENT_URL].sort());
    expect(result.ok && result.value.sentAt).toBe(SENT_AT);
    const data = result.ok ? ratingDataOf("ourtaikoV1", result.value.text) : null;
    expect(data?.songs.get("817")?.get(4)?.notes).toBe(765);
    expect(data?.songs.get("1531")?.get(4)?.notes).toBe(600);
  });

  test.each([
    ["answers 404", body(404, SUPPLEMENT)],
    ["answers 500", body(500, SUPPLEMENT)],
    ["is unreachable", err({ kind: "unreachable", url: SUPPLEMENT_URL } as const)],
    ["times out", err({ kind: "timedOut", url: SUPPLEMENT_URL } as const)],
    ["is not JSON", body(200, "<html>")],
    ["is not of the shape", body(200, JSON.stringify({ songs: "none" }))],
  ])("leaves OurTaiko's feed alone, and says so, when the CDN %s", async (_name, answer) => {
    const { transport } = byAddress({ [FEED]: body(200, ANSWER), [SUPPLEMENT_URL]: answer });
    expect(await read(transport, SUPPLEMENT_URL)).toEqual(
      ok({ text: ANSWER, sentAt: SENT_AT, lacksSupplement: true }),
    );
  });

  test("lacks nothing when the supplement adds no chart", async () => {
    const none = body(200, JSON.stringify({ songs: [] }));
    const { transport } = byAddress({ [FEED]: body(200, ANSWER), [SUPPLEMENT_URL]: none });
    expect(await read(transport, SUPPLEMENT_URL)).toEqual(ok({ text: ANSWER, sentAt: SENT_AT }));
  });

  describe("without its supplement", () => {
    const lacking = { text: ANSWER, sentAt: SENT_AT, lacksSupplement: true };
    const before = JSON.stringify([
      { id: 817, title: "a", constants: { oni: { ...CHART, totalNotes: 1 } } },
      { id: 1531, title: "b", constants: { oni: { ...CHART, totalNotes: 600 } } },
    ]);

    test("takes the charts the feed lacks from the copy kept before, the feed's own first", () => {
      const filled = withKeptCharts(lacking, { text: before, sentAt: 1 });
      const data = ratingDataOf("ourtaikoV1", filled.text);
      expect(filled.sentAt).toBe(SENT_AT);
      expect(data?.songs.get("1531")?.get(4)?.notes).toBe(600);
      expect(data?.songs.get("817")?.get(4)?.notes).toBe(765);
    });

    test("stays as it is with no copy, or one that does not read", () => {
      expect(withKeptCharts(lacking, null)).toBe(lacking);
      expect(withKeptCharts(lacking, { text: "{", sentAt: 1 })).toBe(lacking);
    });

    test("keeps nothing of the copy once the supplement came", () => {
      const whole = { text: ANSWER, sentAt: SENT_AT };
      expect(withKeptCharts(whole, { text: before, sentAt: 1 })).toBe(whole);
    });
  });

  test("asks the CDN nothing when there is no address", async () => {
    const { asked, transport } = byAddress({ [FEED]: body(200, ANSWER) });
    expect(await read(transport, undefined)).toEqual(ok({ text: ANSWER, sentAt: SENT_AT }));
    expect(asked).toEqual([FEED]);
  });

  test("fails with OurTaiko's failure, whatever the CDN holds", async () => {
    const { transport } = byAddress({
      [FEED]: body(500, ANSWER),
      [SUPPLEMENT_URL]: body(200, SUPPLEMENT),
    });
    expect(await read(transport, SUPPLEMENT_URL)).toEqual(err({ code: "badAnswer" }));
    const down = byAddress({ [SUPPLEMENT_URL]: body(200, SUPPLEMENT) });
    expect(await read(down.transport, SUPPLEMENT_URL)).toEqual(err({ code: "unreachable" }));
  });

  test("leaves V2 alone", async () => {
    const { asked, transport } = byAddress({
      [RATING_DATA_URL.ourtaikoV2]: body(200, V2_ANSWER),
      [SUPPLEMENT_URL]: body(200, SUPPLEMENT),
    });
    const result = await readRatingData(
      transport,
      "ourtaikoV2",
      RATING_DATA_URL.ourtaikoV2,
      () => SENT_AT,
      SUPPLEMENT_URL,
    );
    expect(result).toEqual(ok({ text: V2_ANSWER, sentAt: SENT_AT }));
    expect(asked).toEqual([RATING_DATA_URL.ourtaikoV2]);
  });
});

describe("ratingDataOf", () => {
  test("reads the songs in the text, or nothing from text that holds none", () => {
    expect(ratingDataOf("ourtaikoV1", ANSWER)?.songs.get("817")?.get(4)?.notes).toBe(765);
    expect(ratingDataOf("ourtaikoV2", V2_ANSWER)?.songs.get("817")?.get(3)?.notes).toBe(501);
    expect(ratingDataOf("ourtaikoV1", "not json")).toBeNull();
  });
});

describe("the kept rating data", () => {
  test("is kept on the device for its system, and read back", () => {
    const storage = memoryStorage();
    expect(loadRatingData("ourtaikoV1", storage)).toBeNull();
    keepRatingData("ourtaikoV1", { text: ANSWER, sentAt: SENT_AT }, storage);
    expect(loadRatingData("ourtaikoV1", storage)).toEqual({ text: ANSWER, sentAt: SENT_AT });
  });

  test("reads as none when it is broken, from another version or of another shape", () => {
    const storage = memoryStorage();
    storage.setItem("abth.ratingData.ourtaikoV1", "{");
    expect(loadRatingData("ourtaikoV1", storage)).toBeNull();
    storage.setItem("abth.ratingData.ourtaikoV1", JSON.stringify({ v: 2, text: "", sentAt: 1 }));
    expect(loadRatingData("ourtaikoV1", storage)).toBeNull();
    storage.setItem("abth.ratingData.ourtaikoV1", JSON.stringify({ v: 1, text: 3, sentAt: 1 }));
    expect(loadRatingData("ourtaikoV1", storage)).toBeNull();
    storage.setItem("abth.ratingData.ourtaikoV1", JSON.stringify({ v: 1, text: "" }));
    expect(loadRatingData("ourtaikoV1", storage)).toBeNull();
  });

  test("works on without a store, or with one that refuses", () => {
    expect(loadRatingData("ourtaikoV1", undefined)).toBeNull();
    expect(loadRatingData("ourtaikoV1", refusing)).toBeNull();
    expect(() =>
      keepRatingData("ourtaikoV1", { text: ANSWER, sentAt: SENT_AT }, refusing),
    ).not.toThrow();
  });
});
