import { keepSetting, keptSetting, pageStorage } from "../kept-settings";

export const TODAYS_CHANGE_CHOICES = ["shown", "hidden"] as const;
/** Whether the Overview and its picture show what each crown and score rank gained today. */
export type TodaysChangeChoice = (typeof TODAYS_CHANGE_CHOICES)[number];

export const DEFAULT_TODAYS_CHANGE: TodaysChangeChoice = "shown";
/** A day starts in the morning, so a night at the arcade counts as one day past midnight. */
export const DEFAULT_DAY_START = 8;
/** Each whole hour a day may start at. */
export const DAY_START_HOURS: readonly number[] = Array.from({ length: 24 }, (_, hour) => hour);

const CHANGE_KEY = "abth.todaysChange";
const DAY_START_KEY = "abth.dayStart";

const isTodaysChangeChoice = (value: unknown): value is TodaysChangeChoice =>
  (TODAYS_CHANGE_CHOICES as readonly unknown[]).includes(value);
const isHourWritten = (value: unknown): value is string =>
  DAY_START_HOURS.some((hour) => String(hour) === value);

export function keptTodaysChange(storage: Storage | undefined = pageStorage()): TodaysChangeChoice {
  return keptSetting(CHANGE_KEY, isTodaysChangeChoice, storage) ?? DEFAULT_TODAYS_CHANGE;
}

export function keepTodaysChange(
  choice: TodaysChangeChoice,
  storage: Storage | undefined = pageStorage(),
): void {
  keepSetting(CHANGE_KEY, choice, storage);
}

export function keptDayStart(storage: Storage | undefined = pageStorage()): number {
  const hour = keptSetting(DAY_START_KEY, isHourWritten, storage);
  return hour === null ? DEFAULT_DAY_START : Number(hour);
}

export function keepDayStart(hour: number, storage: Storage | undefined = pageStorage()): void {
  keepSetting(DAY_START_KEY, String(hour), storage);
}
