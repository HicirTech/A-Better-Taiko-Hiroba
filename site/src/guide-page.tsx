import { type Guide, guideAddress, guidesOf } from "./guides";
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
        <nav aria-label={words.guides}>
          <h2>{words.guides}</h2>
          <ul>
            {guidesOf(site).map(({ id, title }) => (
              <li key={id}>
                <a href={guideAddress(id)} aria-current={id === guide.id ? "page" : undefined}>
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <article>
          <h1>{guide.title}</h1>
          <p className="lead">{guide.lead}</p>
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
          {guide.sections.map(({ id, title, words: said, alt }) => (
            <section key={id} id={id} className={alt === undefined ? undefined : "beside"}>
              <div>
                <h2>{title}</h2>
                {said.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              {alt !== undefined && (
                <img
                  className="phone"
                  src={`${shots}/${guide.id}-${id}-phone.webp`}
                  width="390"
                  height="800"
                  loading="lazy"
                  alt={alt}
                />
              )}
            </section>
          ))}
        </article>
      </div>
    </Layout>
  );
}
