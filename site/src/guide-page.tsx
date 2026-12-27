import { GUIDE_GROUPS, type Guide, type GuideSection, guideAddress, guidesOf } from "./guides";
import { Layout } from "./layout";
import type { Site } from "./words";

export function GuidePage({ site, guide }: { readonly site: Site; readonly guide: Guide }) {
  const { locale, words } = site;
  const shots = `../shots/${locale}`;
  return (
    <Layout
      site={site}
      page="guide"
      file={guideAddress(guide.id)}
      title={`${guide.title} · ${words.guides}`}
      about={guide.lead}
    >
      <div className="guide">
        <GuideMenu site={site} shown={guide} />
        <article>
          <h1>{guide.title}</h1>
          <p className="lead">{guide.lead}</p>
          {guide.alt !== undefined && (
            <picture>
              <source media="(max-width: 700px)" srcSet={`${shots}/${guide.id}-phone.webp`} />
              <img
                className="window"
                src={`${shots}/${guide.id}-pc.webp`}
                width="1100"
                height="720"
                alt={guide.alt}
              />
            </picture>
          )}
          {guide.sections.map((section) => (
            <Section key={section.id} site={site} section={section} shots={shots} />
          ))}
        </article>
      </div>
    </Layout>
  );
}

/** Every guide by group, each unfolding into its sections; the one shown stands open. */
function GuideMenu({ site, shown }: { readonly site: Site; readonly shown: Guide }) {
  const { words } = site;
  const guides = guidesOf(site);
  return (
    <details className="menu" open>
      <summary>{words.guides}</summary>
      <nav aria-label={words.guides}>
        {(Object.keys(GUIDE_GROUPS) as (keyof typeof GUIDE_GROUPS)[]).map((group) => (
          <section key={group}>
            <h2>{words.guideGroups[group]}</h2>
            {guides
              .filter((guide) => guide.group === group)
              .map(({ id, title, sections }) => (
                <details key={id} open={id === shown.id}>
                  <summary>
                    <a href={guideAddress(id)} aria-current={id === shown.id ? "page" : undefined}>
                      {title}
                    </a>
                  </summary>
                  <ul>
                    {sections.map((section) => (
                      <li key={section.id}>
                        <a href={guideAddress(id, section.id)}>{section.title}</a>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
          </section>
        ))}
      </nav>
    </details>
  );
}

function Section({
  site: { words },
  section,
  shots,
}: {
  readonly site: Site;
  readonly section: GuideSection;
  readonly shots: string;
}) {
  const { id, title, words: said = [], steps = [], phone, computer, alt, picture } = section;
  const drawn = picture !== undefined && (
    <img
      className="phone"
      src={`${shots}/${picture}.webp`}
      width="390"
      height="800"
      loading="lazy"
      alt={alt}
    />
  );
  return (
    <section id={id} className={drawn !== false ? "beside" : undefined}>
      <div>
        <h2>{title}</h2>
        {said.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {steps.length > 0 && (
          <ol>
            {steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        )}
        {(phone !== undefined || computer !== undefined) && (
          <dl className="devices">
            {phone !== undefined && (
              <div>
                <dt>{words.onPhone}</dt>
                <dd>{phone}</dd>
              </div>
            )}
            {computer !== undefined && (
              <div>
                <dt>{words.onComputer}</dt>
                <dd>{computer}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
      {drawn}
    </section>
  );
}
