const twoDigits = (value: number) => String(value).padStart(2, "0");

/** The calendar day a time falls on in the device's zone, written so that days sort by their words. */
export function localDayOf(time: string): string {
  const date = new Date(time);
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

/** When the day `now` falls in began, a day starting at `hour` o'clock in the device's zone. */
export function dayStartOf(now: Date, hour: number): Date {
  // An hour a clock change skips starts the day as the clock goes on.
  const startOf = (daysBack: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysBack, hour);
  const today = startOf(0);
  return today.getTime() <= now.getTime() ? today : startOf(1);
}
