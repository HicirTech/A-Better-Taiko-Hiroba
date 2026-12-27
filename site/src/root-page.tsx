import { LOCALE_NAMES } from "@abth/i18n";
import { SITE_NAME } from "./address";
import { SiteName } from "./site-name";
import { SITES } from "./words";

/** Shown only where no script runs: the languages to pick from. */
export const RootPage = () => (
  <html lang="en">
    <head>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{SITE_NAME}</title>
      <SiteName />
      <link rel="icon" type="image/png" sizes="192x192" href="icon.png" />
      <link rel="stylesheet" href="site.css" />
      <script type="module" src="root.js" />
    </head>
    <body>
      <main className="band">
        <h1>{SITE_NAME}</h1>
        <ul>
          {SITES.map(({ locale }) => (
            <li key={locale}>
              <a href={`${locale}/index.html`} lang={locale}>
                {LOCALE_NAMES[locale]}
              </a>
            </li>
          ))}
        </ul>
      </main>
    </body>
  </html>
);
