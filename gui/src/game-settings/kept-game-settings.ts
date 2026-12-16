import {
  GAME_SETTING_KEYS,
  type GameSettingChoice,
  type GameSettingChoices,
  type GameSettingKey,
  isGameSettingValue,
  isRecord,
} from "@abth/core";

import { keptRead } from "../shared/reads/kept-read";
import { type GameSettingsView, isGameSettings } from "../shared/session-port";

const isChoice = (value: unknown): value is GameSettingChoice =>
  isRecord(value) && isGameSettingValue(value.value) && typeof value.label === "string";

function choicesIn(value: unknown): GameSettingChoices | null {
  if (!isRecord(value)) {
    return null;
  }

  const choices = {} as Record<GameSettingKey, readonly GameSettingChoice[]>;
  for (const key of GAME_SETTING_KEYS) {
    const list: unknown = value[key];
    if (!Array.isArray(list) || !list.every(isChoice)) {
      return null;
    }
    choices[key] = list.map(({ value: choice, label }) => ({ value: choice, label }));
  }
  return choices;
}

function gameSettingsIn({
  state,
  choices,
  doubleChartsLocked,
}: Record<string, unknown>): GameSettingsView | null {
  const keptChoices = choicesIn(choices);
  return isGameSettings(state) && keptChoices !== null && typeof doubleChartsLocked === "boolean"
    ? { state, choices: keptChoices, doubleChartsLocked }
    : null;
}

/** The settings page as last read, shown while it is read again after a launch. */
export const KEPT_GAME_SETTINGS = keptRead("abth.keptGameSettings", 1, gameSettingsIn);
