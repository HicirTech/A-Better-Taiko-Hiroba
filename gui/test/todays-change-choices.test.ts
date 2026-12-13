import { describe, expect, test } from "bun:test";

import {
  keepDayStart,
  keepTodaysChange,
  keptDayStart,
  keptTodaysChange,
} from "../src/shared/todays-change/todays-change-choices";
import { memoryStorage, refusing } from "./storage-fakes";

describe("keptTodaysChange", () => {
  test("shows today's change until Settings hides it, and keeps the choice", () => {
    const storage = memoryStorage();
    expect(keptTodaysChange(storage)).toBe("shown");
    keepTodaysChange("hidden", storage);
    expect(keptTodaysChange(storage)).toBe("hidden");
    keepTodaysChange("shown", storage);
    expect(keptTodaysChange(storage)).toBe("shown");
  });

  test("shows it for a store that refuses or holds something else", () => {
    const storage = memoryStorage();
    storage.setItem("abth.todaysChange", "off");
    expect(keptTodaysChange(storage)).toBe("shown");
    expect(keptTodaysChange(refusing)).toBe("shown");
  });
});

describe("keptDayStart", () => {
  test("starts a day at 8:00 until Settings moves it, and keeps each hour, midnight too", () => {
    const storage = memoryStorage();
    expect(keptDayStart(storage)).toBe(8);
    keepDayStart(0, storage);
    expect(keptDayStart(storage)).toBe(0);
    keepDayStart(23, storage);
    expect(keptDayStart(storage)).toBe(23);
  });

  test("starts at 8:00 for a store that refuses or holds no hour of the day", () => {
    const storage = memoryStorage();
    for (const kept of ["24", "-1", "7.5", "08", "eight", ""]) {
      storage.setItem("abth.dayStart", kept);
      expect(keptDayStart(storage)).toBe(8);
    }
    expect(keptDayStart(refusing)).toBe(8);
  });
});
