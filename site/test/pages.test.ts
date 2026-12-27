import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { GuidePage } from "../src/guide-page";
import { guidesOf } from "../src/guides";
import { HomePage } from "../src/home-page";
import { SITES } from "../src/words";

const PUBLIC = join(import.meta.dir, "../public");
const RELEASE = { version: "1.0.0", date: "", notes: [] };

test.each(SITES.map((site) => [site.locale, site] as const))(
  "every picture the %s pages name is there",
  (_locale, site) => {
    const pages = [
      HomePage({ site, releases: [RELEASE] }),
      ...guidesOf(site).map((guide) => GuidePage({ site, guide })),
    ].map((page) => renderToStaticMarkup(page));

    const named = pages.join("").matchAll(/(?:src|srcSet)="\.\.\/(shots\/[^"]+)"/g);
    const missing = [...new Set([...named].map(([, path = ""]) => path))].filter(
      (path) => !existsSync(join(PUBLIC, path)),
    );

    expect(missing).toEqual([]);
  },
);

test.each(SITES.map((site) => [site.locale, site] as const))(
  "no %s guide names two parts alike",
  (_locale, site) => {
    for (const guide of guidesOf(site)) {
      const page = renderToStaticMarkup(GuidePage({ site, guide }));
      const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);

      expect(ids).toEqual([...new Set(ids)]);
    }
  },
);
