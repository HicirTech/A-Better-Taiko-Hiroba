import { Layout } from "./layout";
import type { Site } from "./words";

export function SongPage({ site }: { readonly site: Site }) {
  const { words } = site;
  return (
    <Layout
      site={site}
      page="song"
      file="song.html"
      title={`${words.songTitle} · A Better Taiko Hiroba`}
      about={words.songAbout}
    >
      <div id="song" className="band">
        <p className="note">{words.readingSong}</p>
      </div>
    </Layout>
  );
}
