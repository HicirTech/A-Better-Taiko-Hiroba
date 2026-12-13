import type { Translator } from "@abth/i18n";

/** What a count gained or lost today: "+3" at its figure's top right, and the screen readers' words. */
export interface ItemChange {
  readonly shown: string;
  readonly said: string;
}

/** A count's change as it shows and is said; none for no change. */
export function itemChange(
  count: number,
  since: string | null,
  { t, number, dateTime }: Translator,
): ItemChange | undefined {
  if (count === 0) {
    return undefined;
  }

  const shown = `${count > 0 ? "+" : "−"}${number(Math.abs(count))}`;
  return {
    shown,
    said:
      since === null
        ? t("panel.changeToday", { change: shown })
        : t("panel.changeSince", { change: shown, time: dateTime(since) }),
  };
}
