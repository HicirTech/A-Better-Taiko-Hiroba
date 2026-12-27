import { afterEach, describe, expect, spyOn, test } from "bun:test";

import { isPictureAbsent } from "../src/song-list";

const asked = spyOn(globalThis, "fetch");

afterEach(() => {
  asked.mockReset();
});

describe("isPictureAbsent", () => {
  test.each([
    [404, true],
    [429, false],
    [200, false],
  ])("takes the answer %p as absent: %p", async (status, absent) => {
    asked.mockResolvedValue(new Response(null, { status }));

    expect(await isPictureAbsent("chart.webp")).toBe(absent);
  });

  test("takes no answer as a failed read", async () => {
    asked.mockRejectedValue(new TypeError("Failed to fetch"));

    expect(await isPictureAbsent("chart.webp")).toBe(false);
  });
});
