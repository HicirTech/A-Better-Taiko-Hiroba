import { useColorScheme } from "@mui/material";
import { useEffect } from "react";

import type { SystemBarIcons } from "../platform/system-bars";

/** Keeps the system bars' icons readable on the page's scheme, not the phone's own. */
export function KeepBarIcons({ bars }: { readonly bars: SystemBarIcons }) {
  const { colorScheme } = useColorScheme();
  useEffect(() => {
    if (colorScheme !== undefined) {
      bars.set(colorScheme);
    }
  }, [bars, colorScheme]);
  return null;
}
