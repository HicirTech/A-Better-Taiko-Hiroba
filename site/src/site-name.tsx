import { SITE_ADDRESS, SITE_NAME } from "./address";

const SAID = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "ABTH",
  url: `${SITE_ADDRESS}/`,
});

/** Tells search engines the site's name, which they show over its results. */
export const SiteName = () => (
  // biome-ignore lint/security/noDangerouslySetInnerHtml: our own constant, which React would escape.
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SAID }} />
);
