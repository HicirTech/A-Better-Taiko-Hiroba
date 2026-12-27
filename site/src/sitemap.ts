import { SITE_ADDRESS } from "./address";

/** The pages search engines are to find, each a path from the site's root. */
export const sitemapOf = (pages: readonly string[]): string =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...pages.map((page) => `<url><loc>${SITE_ADDRESS}/${page}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");

export const ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ADDRESS}/sitemap.xml\n`;
