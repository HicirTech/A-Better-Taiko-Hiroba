import type { PlainMessageKey, Translator } from "@abth/i18n";
import { List } from "@mui/material";
import { useId } from "react";

import {
  DAY_START_HOURS,
  TODAYS_CHANGE_CHOICES,
  type TodaysChangeChoice,
} from "../shared/todays-change/todays-change-choices";
import { ChoiceRow } from "../ui/choice-row";
import { HomeIcon } from "../ui/icons";
import { SelectRow } from "../ui/select-row";
import { SettingsSection } from "../ui/settings-section";

const CHANGE_LABEL = {
  shown: "gameSettings.shown",
  hidden: "gameSettings.hidden",
} as const satisfies Record<TodaysChangeChoice, PlainMessageKey>;

/** Each hour a day may start at, as the locale writes a time of day. */
function hourChoices(locale: string) {
  const hours = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  // Any day's date: only the hour is written.
  return DAY_START_HOURS.map((hour) => ({
    value: String(hour),
    label: hours.format(new Date(2000, 0, 1, hour)),
  }));
}

/** Whether the Overview shows today's change, and the hour a day starts. */
export function OverviewSection({
  todaysChangeShown,
  dayStart,
  i18n,
  onTodaysChangeShown,
  onDayStart,
}: {
  readonly todaysChangeShown: TodaysChangeChoice;
  readonly dayStart: number;
  readonly i18n: Translator;
  readonly onTodaysChangeShown: (next: TodaysChangeChoice) => void;
  readonly onDayStart: (next: number) => void;
}) {
  const { t } = i18n;
  const headingId = useId();
  return (
    <SettingsSection
      id="overview-settings"
      headingId={headingId}
      icon={<HomeIcon fontSize="small" />}
      title={t("settings.overview")}
    >
      <List disablePadding>
        <ChoiceRow
          id="todays-change"
          label={t("settings.todaysChange")}
          hint={t("settings.todaysChangeHint")}
          choices={TODAYS_CHANGE_CHOICES.map((choice) => ({
            value: choice,
            label: t(CHANGE_LABEL[choice]),
          }))}
          chosen={todaysChangeShown}
          onChoose={onTodaysChangeShown}
        />
        <SelectRow
          id="day-start"
          label={t("settings.dayStart")}
          hint={t("settings.dayStartHint")}
          choices={hourChoices(i18n.locale)}
          chosen={String(dayStart)}
          onChoose={(hour) => onDayStart(Number(hour))}
        />
      </List>
    </SettingsSection>
  );
}
