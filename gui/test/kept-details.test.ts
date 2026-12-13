import { describe, expect, test } from "bun:test";

import { forgetDetails, keepDetails, loadDetails } from "../src/app/kept-details";
import { memoryStorage, refusing } from "./storage-fakes";

const KEY = "abth.openDetails";
const KEPT = {
  from: "scores",
  opened: { songNo: "1019", difficulty: "ura", page: "scores" },
} as const;

describe("the details left open, kept on the device", () => {
  test("come back as kept, with the page they stood over", () => {
    const storage = memoryStorage();
    keepDetails(KEPT, storage);
    expect(loadDetails(storage)).toEqual(KEPT);
  });

  test("keep a song opened with no chart in view", () => {
    const storage = memoryStorage();
    const song = { from: "overview", opened: { songNo: "1001", difficulty: null, page: "song" } };
    keepDetails(song as never, storage);
    expect(loadDetails(storage)).toEqual(song as never);
  });

  test("are none before anything is kept, and after forgetting", () => {
    const storage = memoryStorage();
    expect(loadDetails(storage)).toBeNull();
    keepDetails(KEPT, storage);
    forgetDetails(storage);
    expect(loadDetails(storage)).toBeNull();
  });

  test("are none of another version, another shape or text that does not parse", () => {
    const storage = memoryStorage();
    const kept = { v: 1, from: "scores", songNo: "1019", difficulty: "ura", tab: "scores" };
    const reads = (value: unknown) => {
      storage.setItem(KEY, typeof value === "string" ? value : JSON.stringify(value));
      return loadDetails(storage);
    };
    expect(reads(kept)).toEqual(KEPT);
    expect(reads({ ...kept, v: 2 })).toBeNull();
    expect(reads({ ...kept, from: "nowhere" })).toBeNull();
    expect(reads({ ...kept, songNo: 1019 })).toBeNull();
    expect(reads({ ...kept, songNo: "abc" })).toBeNull();
    expect(reads({ ...kept, difficulty: "impossible" })).toBeNull();
    expect(reads({ ...kept, difficulty: 3 })).toBeNull();
    expect(reads({ ...kept, tab: "third" })).toBeNull();
    expect(reads("{not json")).toBeNull();
  });

  test("are none from a store that refuses, and keeping or forgetting there is harmless", () => {
    expect(loadDetails(refusing)).toBeNull();
    expect(() => keepDetails(KEPT, refusing)).not.toThrow();
    expect(() => forgetDetails(refusing)).not.toThrow();
  });
});
