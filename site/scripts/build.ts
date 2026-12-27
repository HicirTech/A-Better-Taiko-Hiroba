/** Builds the site into `site/out`: a folder of pages for each language, and what they share. */
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@abth/i18n";
import type { Palette, PaletteMode } from "@mui/material";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { appTheme } from "../../gui/src/theme/app-theme";
import { GuidePage } from "../src/guide-page";
import { guideAddress, guidesOf } from "../src/guides";
import { HomePage } from "../src/home-page";
import type { ReleaseNotes } from "../src/releases";
import { RootPage } from "../src/root-page";
import { ROBOTS, sitemapOf } from "../src/sitemap";
import { SongPage } from "../src/song-page";
import { SITES } from "../src/words";

const ROOT = join(import.meta.dir, "..");
const OUT = join(ROOT, "out");
const LIST_BRANCH = process.env.ABTH_SONG_LIST_BRANCH ?? "main";

const git = (...args: string[]): string =>
  Bun.spawnSync(["git", ...args], { cwd: ROOT })
    .stdout.toString()
    .trim();

interface Release {
  readonly version: string;
  readonly released: Date;
  readonly notes: Readonly<Partial<Record<Locale, readonly string[]>>>;
}

/** Each released version, from the update feed its tag holds, the newest first. */
const RELEASES: readonly Release[] = git("tag", "--sort=-v:refname", "--list", "v*")
  .split("\n")
  .map((tag) => {
    const { version, notes } = JSON.parse(git("show", `${tag}:gui/update.json`));
    return { version, notes, released: new Date(git("log", "-1", "--format=%cs", tag)) };
  });

/** Its notes in `locale`; the first two versions have none in Japanese or Traditional Chinese. */
function releasesIn(locale: Locale): readonly ReleaseNotes[] {
  const day = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const stead: Locale = locale === "zh-Hant" ? "zh-Hans" : "en";
  return RELEASES.map(({ version, released, notes }) => ({
    version,
    date: day.format(released),
    notes: notes[locale] ?? notes[stead] ?? [],
  }));
}

interface ModesOfTheme {
  readonly colorSchemes: Readonly<Record<PaletteMode, { readonly palette: Palette }>>;
}

/** The app's own colours for the site's styles, in light and in dark. */
function themeStyles(): string {
  // MUI's own type names the modes only for a theme of CSS variables, which the app's is not.
  const { light, dark } = (appTheme as unknown as ModesOfTheme).colorSchemes;
  const both = (colourOf: (palette: Palette) => string) =>
    `light-dark(${colourOf(light.palette)}, ${colourOf(dark.palette)})`;
  const selected = ({ primary, action }: Palette) =>
    `color-mix(in srgb, ${primary.main} ${action.selectedOpacity * 100}%, transparent)`;
  const colours = {
    page: both(({ background }) => background.default),
    card: both(({ background }) => background.paper),
    ink: both(({ text }) => text.primary),
    soft: both(({ text }) => text.secondary),
    line: both(({ divider }) => divider),
    primary: both(({ primary }) => primary.main),
    "primary-dark": both(({ primary }) => primary.dark),
    "on-primary": both(({ primary }) => primary.contrastText),
    tint: both(selected),
  };
  const lines = Object.entries(colours).map(([name, colour]) => `--${name}:${colour};`);
  return `:root{${lines.join("")}--mark:url("search.svg")}\n`;
}

function write(name: string, page: ReactElement): void {
  writeFileSync(join(OUT, name), `<!doctype html>${renderToStaticMarkup(page)}`);
}

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, "public"), OUT, { recursive: true });
writeFileSync(
  join(OUT, "site.css"),
  themeStyles() + (await Bun.file(join(ROOT, "src/site.css")).text()),
);
write("index.html", RootPage());
for (const site of SITES) {
  const { locale } = site;
  mkdirSync(join(OUT, locale));
  write(`${locale}/index.html`, HomePage({ site, releases: releasesIn(locale) }));
  write(`${locale}/song.html`, SongPage({ site }));
  for (const guide of guidesOf(site)) {
    write(`${locale}/${guideAddress(guide.id)}`, GuidePage({ site, guide }));
  }
}
// Not the song page, which holds nothing until it is told which song.
const listed = SITES.flatMap((site) =>
  ["index.html", ...guidesOf(site).map(({ id }) => guideAddress(id))].map(
    (file) => `${site.locale}/${file}`,
  ),
);
writeFileSync(join(OUT, "sitemap.xml"), sitemapOf(listed));
writeFileSync(join(OUT, "robots.txt"), ROBOTS);
const built = await Bun.build({
  entrypoints: [join(ROOT, "src/client.tsx"), join(ROOT, "src/root.ts")],
  outdir: OUT,
  target: "browser",
  minify: true,
  define: {
    "process.env.NODE_ENV": '"production"',
    SONG_LIST_URL: JSON.stringify(
      `https://raw.githubusercontent.com/HicirTech/abth-cdn/${LIST_BRANCH}/songs/songs.json`,
    ),
  },
});
if (!built.success) {
  throw new Error("the pages' script did not build");
}
console.log(
  built.outputs.map(({ path, size }) => `${path} ${Math.round(size / 1024)} KB`).join("\n"),
);
