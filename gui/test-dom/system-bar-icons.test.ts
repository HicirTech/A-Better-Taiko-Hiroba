import { describe, expect, test } from "bun:test";
import { ThemeProvider } from "@mui/material";
import { render } from "@testing-library/react/pure";
import { createElement } from "react";

import { APP_THEMES } from "../src/theme/app-theme";
import type { ThemeMode } from "../src/theme/appearance";
import { FollowMode } from "../src/theme/follow-mode";
import { KeepBarIcons } from "../src/theme/system-bar-icons";
import { inADocument } from "./document";

inADocument();

const barsIn = (mode: ThemeMode, theme: "default" | "hiroba" = "default") => {
  const said: string[] = [];
  const bars = { set: (scheme: "light" | "dark") => void said.push(scheme) };
  const window = (next: ThemeMode) =>
    createElement(
      ThemeProvider,
      { theme: APP_THEMES[theme], defaultMode: mode, storageManager: null },
      createElement(FollowMode, { mode: next }),
      createElement(KeepBarIcons, { bars }),
    );
  return { said, window };
};

describe("the system bar icons", () => {
  test("are told the dark scheme while the page is dark", () => {
    const { said, window } = barsIn("dark");
    render(window("dark"));
    expect(said.at(-1)).toBe("dark");
  });

  test("are told the light scheme while the page is light, in Hiroba's theme too", () => {
    const { said, window } = barsIn("light", "hiroba");
    render(window("light"));
    expect(said.at(-1)).toBe("light");
  });

  test("follow the mode as Settings changes it", () => {
    const { said, window } = barsIn("light");
    const drawn = render(window("light"));
    drawn.rerender(window("dark"));
    expect(said.at(-1)).toBe("dark");
    drawn.rerender(window("light"));
    expect(said.at(-1)).toBe("light");
  });
});
