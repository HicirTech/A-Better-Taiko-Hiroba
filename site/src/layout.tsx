import { LOCALE_NAMES } from "@abth/i18n";
import type { ReactNode } from "react";
import { SITE_ADDRESS, SITE_NAME } from "./address";
import { guideAddress } from "./guides";
import { SiteName } from "./site-name";
import { SITES, type Site } from "./words";

const REPOSITORY = "https://github.com/HicirTech/A-Better-Taiko-Hiroba";

/** The token of Cloudflare Web Analytics, which counts visits; a build without one counts none. */
const ANALYTICS_TOKEN = process.env.ABTH_ANALYTICS_TOKEN;

export type PageName = "home" | "song" | "guide";

const CREDITS: readonly (readonly [string, string])[] = [
  ["太鼓の達人 譜面とかWiki", "https://wikiwiki.jp/taiko-fumen/"],
  ["太鼓の達人 収録曲リスト", "https://taiko.namco-ch.net/taiko/en/songlist/"],
  ["OurTaiko", "https://github.com/OurTaiko/OurTaikoWiki"],
  ["ESE", "https://ese.tjadataba.se/ESE/ESE"],
  ["taiko.wiki", "https://taiko.wiki/"],
  ["TJA Renderer", "https://github.com/jack9966qk/TJARenderer"],
];

/** A page in one language's folder; what every language shares lies one folder up. */
export function Layout({
  site,
  page,
  file,
  title,
  about,
  children,
}: {
  readonly site: Site;
  readonly page: PageName;
  /** The page's file, the same in each language's folder. */
  readonly file: string;
  readonly title: string;
  readonly about: string;
  readonly children: ReactNode;
}) {
  const { locale, words } = site;
  return (
    <html lang={locale}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={about} />
        {SITES.map((each) => (
          <link
            key={each.locale}
            rel="alternate"
            hrefLang={each.locale}
            href={`${SITE_ADDRESS}/${each.locale}/${file}`}
          />
        ))}
        <meta property="og:site_name" content={SITE_NAME} />
        {page === "home" && <SiteName />}
        <link rel="icon" type="image/png" sizes="192x192" href="../icon.png" />
        <link rel="stylesheet" href="../site.css" />
      </head>
      <body>
        <header className="top">
          <a className="brand" href="index.html">
            <img src="../icon.webp" alt="" width="40" height="40" />
            <span>{SITE_NAME}</span>
          </a>
          <div id="site-search-bar">
            <input type="search" placeholder={words.search} aria-label={words.search} />
          </div>
          <nav aria-label={words.menu}>
            <a href={guideAddress("overview")} aria-current={page === "guide" ? "page" : undefined}>
              {words.guides}
            </a>
            <a href={REPOSITORY}>GitHub</a>
            <details className="languages">
              <summary aria-label={words.language}>{LOCALE_NAMES[locale]}</summary>
              <ul>
                {SITES.map((each) => (
                  <li key={each.locale}>
                    <a
                      href={`../${each.locale}/${file}`}
                      lang={each.locale}
                      hrefLang={each.locale}
                      data-locale={each.locale}
                      aria-current={each.locale === locale ? "true" : undefined}
                    >
                      {LOCALE_NAMES[each.locale]}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          <p>{words.unofficial}</p>
          <p>
            {words.sources}{" "}
            {CREDITS.map(([name, url], at) => (
              <span key={name}>
                {at > 0 && " · "}
                <a href={url}>{name}</a>
              </span>
            ))}
          </p>
          <p>
            <a href={REPOSITORY}>{words.licence}</a> {words.privacy}
          </p>
          {ANALYTICS_TOKEN && <p>{words.analytics}</p>}
        </footer>
        <script type="module" src="../client.js" />
        {ANALYTICS_TOKEN && (
          <script
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: ANALYTICS_TOKEN })}
          />
        )}
      </body>
    </html>
  );
}
