import { Layout } from "./layout";
import { addressOf, downloadsOf, type ReleaseNotes } from "./releases";
import type { Site } from "./words";

const RECENT_RELEASES = 4;
/** What the app does that Hiroba does not, each with the picture that shows it. */
const FEATURES = [
  ["offline", "scores"],
  ["search", "overview-search"],
  ["sets", "favorites-sets"],
  ["suggest", "knowYourself-suggest"],
] as const;

/** Puts the reader's own system first, before the page is drawn. */
const PICK_SYSTEM = `(()=>{const a=navigator.userAgent;const s=/Android/.test(a)?"android":/iPhone|iPad/.test(a)||(/Mac/.test(a)&&navigator.maxTouchPoints>1)?"ios":/Mac/.test(a)?"mac":/Windows/.test(a)?"windows":"";const c=document.querySelector('[data-system="'+s+'"]');if(!c)return;c.classList.add("yours");c.parentElement.prepend(c);const h=document.querySelector("#get");h.textContent=h.dataset[s];if(s==="ios")h.href="#web"})()`;

export function HomePage({
  site,
  releases,
}: {
  readonly site: Site;
  readonly releases: readonly ReleaseNotes[];
}) {
  const { locale, words } = site;
  const { downloadFor, features, files: fileWords, needs, systems, web } = words;
  const [latest, ...older] = releases;
  if (latest === undefined) {
    throw new Error("the home page needs a release");
  }
  const { version } = latest;
  const shots = `../shots/${locale}`;
  return (
    <Layout site={site} page="home" file="index.html" title={words.title} about={words.about}>
      <section className="hero">
        <div className="hero-words">
          <h1>{words.headline}</h1>
          <p>{words.lead}</p>
          <p>
            <a
              className="button"
              id="get"
              href="#download"
              data-windows={downloadFor.windows}
              data-mac={downloadFor.mac}
              data-android={downloadFor.android}
              data-ios={downloadFor.ios}
            >
              {words.download}
            </a>
          </p>
          <p className="fine">{words.latest(version, latest.date)}</p>
        </div>
        <div className="hero-shots">
          <img
            className="window"
            src={`${shots}/overview-pc.webp`}
            width="1100"
            height="720"
            alt={words.overviewOnPc}
          />
          <img
            className="phone"
            src={`${shots}/overview-phone.webp`}
            width="390"
            height="800"
            alt={words.overviewOnPhone}
          />
        </div>
      </section>

      <section className="band features">
        {FEATURES.map(([name, shot]) => (
          <article key={name}>
            <div>
              <h2>{features[name].title}</h2>
              <p>{features[name].words}</p>
            </div>
            <picture>
              <source media="(max-width: 700px)" srcSet={`${shots}/${shot}-phone.webp`} />
              <img
                className="window"
                src={`${shots}/${shot}-pc.webp`}
                width="1100"
                height="720"
                loading="lazy"
                alt={features[name].alt}
              />
            </picture>
          </article>
        ))}
      </section>

      <section className="band" id="download">
        <h2>{words.downloadVersion(version)}</h2>
        <ul className="downloads">
          {downloadsOf(version).map(({ system, files }) => (
            <li key={system} data-system={system}>
              <h3>{systems[system]}</h3>
              <p>{needs[system]}</p>
              {files.map(({ label, file }) => (
                <a className="button" key={file} href={addressOf(version, file)}>
                  {fileWords[label]}
                </a>
              ))}
            </li>
          ))}
        </ul>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed script of ours, run at once */}
        <script dangerouslySetInnerHTML={{ __html: PICK_SYSTEM }} />
      </section>

      <section className="web" id="web">
        <div>
          <h2>{web.title}</h2>
          <p>
            <strong>{web.soon}</strong> {web.how}
          </p>
          <p>{web.now}</p>
          <p>
            <a href="https://sideloadly.io/">{web.sideloadly}</a>
          </p>
        </div>
        <ol>
          {web.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section className="band notes">
        <h2>{words.notes}</h2>
        <ReleaseEntry release={latest} open />
        {older.slice(0, RECENT_RELEASES).map((release) => (
          <ReleaseEntry key={release.version} release={release} />
        ))}
        <details className="older">
          <summary>{words.olderNotes}</summary>
          {older.slice(RECENT_RELEASES).map((release) => (
            <ReleaseEntry key={release.version} release={release} />
          ))}
        </details>
      </section>
    </Layout>
  );
}

function ReleaseEntry({
  release,
  open = false,
}: {
  readonly release: ReleaseNotes;
  readonly open?: boolean;
}) {
  return (
    <details open={open}>
      <summary>
        <strong>{release.version}</strong> {release.date}
      </summary>
      <ul>
        {release.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </details>
  );
}
