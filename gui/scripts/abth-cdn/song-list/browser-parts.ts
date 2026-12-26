import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import electronPath from "electron";
import { USER_AGENT } from "../fumen-db";
import { type PoliteSiteParts, REAL_PARTS, type SiteAnswer } from "./polite-site";

const WINDOW_LIMIT_MS = 90_000;

/** Reads pages in a browser window under the project's name; `close` forgets its profile. */
export function createBrowserParts(): PoliteSiteParts & { close(): void } {
  const folder = mkdtempSync(join(tmpdir(), "abth-browser-"));
  const outFile = join(folder, "page.json");
  const opened = async (url: string): Promise<SiteAnswer> => {
    rmSync(outFile, { force: true });
    const window = Bun.spawn(
      [
        String(electronPath),
        join(import.meta.dir, "browser-window.cjs"),
        join(folder, "profile"),
        url,
        USER_AGENT,
        outFile,
      ],
      { stdout: "ignore", stderr: "ignore", timeout: WINDOW_LIMIT_MS },
    );
    if ((await window.exited) !== 0) {
      throw new Error(`the browser window failed on ${url}`);
    }
    return JSON.parse(readFileSync(outFile, "utf8")) as SiteAnswer;
  };
  return {
    fetch: (url) => (url.endsWith("/robots.txt") ? REAL_PARTS.fetch(url) : opened(url)),
    pause: REAL_PARTS.pause,
    close: () => rmSync(folder, { recursive: true, force: true }),
  };
}
