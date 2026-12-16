import { SystemBars, SystemBarsStyle } from "@capacitor/core";

import type { SystemBarIcons } from "./system-bars";

/** Android's system bars, through Capacitor's SystemBars plugin. */
export const capacitorBars: SystemBarIcons = {
  set: (scheme) =>
    void SystemBars.setStyle({
      style: scheme === "dark" ? SystemBarsStyle.Dark : SystemBarsStyle.Light,
    }),
};
