import {
  DIFFICULTIES,
  HIROBA_LANG,
  type Marked,
  nameLanguage,
  segmentsOf,
  shownName,
} from "@abth/core";
import { type KeyboardEvent, type ReactNode, useDeferredValue, useMemo, useState } from "react";
import {
  DIFFICULTY_COLOUR,
  DIFFICULTY_LABEL,
  GENRE_COLOUR,
} from "../../gui/src/shared/song-catalogue/genre-look";
import { type FoundGuide, type FoundSong, findGuides, findSongs } from "./find";
import { readSongList, type SiteSong } from "./song-list";
import type { Site } from "./words";

const OPTION = "site-search-option";

const marked = (words: Marked): ReactNode =>
  segmentsOf(words).map(({ text, bold }, at) =>
    // biome-ignore lint/suspicious/noArrayIndexKey: a piece is its place in the words
    bold ? <mark key={at}>{text}</mark> : <span key={at}>{text}</span>,
  );

const songAddress = ({ songNo }: SiteSong): string => `song.html#${songNo}`;

function SongLines({
  site: { locale, words, t },
  found: { song, shown, other },
}: {
  readonly site: Site;
  readonly found: FoundSong;
}) {
  return (
    <>
      <span className="genres" aria-hidden>
        {song.genres.map((genre) => (
          <i key={genre} style={{ background: GENRE_COLOUR[genre] }} />
        ))}
      </span>
      <span className="names">
        <span lang={nameLanguage(song, shownName(song, locale))}>{marked(shown)}</span>
        <small lang={HIROBA_LANG}>{other ? marked(other) : song.artists.join("、")}</small>
      </span>
      {song.left && <small>{words.left}</small>}
      <span className="badges">
        {DIFFICULTIES.map((difficulty) => {
          const level = song.levels[difficulty];
          return level === null ? null : (
            <span
              key={difficulty}
              style={{ background: DIFFICULTY_COLOUR[difficulty] }}
              title={t("song.level", { difficulty: t(DIFFICULTY_LABEL[difficulty]), level })}
            >
              {level}
            </span>
          );
        })}
      </span>
    </>
  );
}

const GuideLines = ({ found: { title, words } }: { readonly found: FoundGuide }) => (
  <span className="names">
    <span>{title}</span>
    <small>{marked(words)}</small>
  </span>
);

type Songs = readonly SiteSong[] | "reading" | "failed";

/** The site's one search: songs by any of their names, and the guides by their words. */
export function SiteSearch({ site, typed }: { readonly site: Site; readonly typed: string }) {
  const { words } = site;
  const [query, setQuery] = useState(typed);
  const [songs, setSongs] = useState<Songs | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const asked = useDeferredValue(query);
  const guides = useMemo(() => findGuides(site, asked), [site, asked]);
  const found = useMemo(
    () => (Array.isArray(songs) ? findSongs(site, songs as readonly SiteSong[], asked) : []),
    [site, songs, asked],
  );
  const addresses = [
    ...found.map(({ song }) => songAddress(song)),
    ...guides.map(({ address }) => address),
  ];
  const shut = () => {
    setOpen(false);
    setActive(-1);
  };

  // The list is read once the reader turns to the search, so other visits do not fetch it.
  const start = () => {
    setOpen(true);
    if (songs === null || songs === "failed") {
      setSongs("reading");
      readSongList().then(
        (list) => setSongs(list),
        () => setSongs("failed"),
      );
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const { length } = addresses;
    // An input method's own Enter picks its word, not a result.
    if (event.nativeEvent.isComposing) {
      return;
    }
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && length > 0) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((now) => (now === -1 && step === -1 ? length - 1 : (now + step + length) % length));
    } else if (event.key === "Enter") {
      const address = addresses[Math.max(0, active)];
      if (address !== undefined) {
        event.preventDefault();
        shut();
        window.location.assign(address);
      }
    } else if (event.key === "Escape") {
      shut();
    }
  };

  const option = (at: number, content: ReactNode) => (
    <a
      key={addresses[at]}
      id={`${OPTION}-${at}`}
      role="option"
      aria-selected={at === active}
      tabIndex={-1}
      href={addresses[at]}
      onClick={shut}
    >
      {content}
    </a>
  );
  const shown = open && asked.trim() !== "";
  return (
    <search
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          shut();
        }
      }}
    >
      <input
        id="site-search"
        type="search"
        role="combobox"
        aria-label={words.search}
        aria-expanded={shown}
        aria-controls="site-search-results"
        aria-activedescendant={active === -1 ? undefined : `${OPTION}-${active}`}
        autoComplete="off"
        placeholder={words.search}
        value={query}
        onFocus={start}
        onChange={(event) => {
          start();
          setQuery(event.target.value);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
      />
      {shown && (
        <div id="site-search-results" className="results" role="listbox" aria-label={words.results}>
          {found.length > 0 && (
            // biome-ignore lint/a11y/useSemanticElements: a group of options, as a listbox holds
            <div role="group" aria-label={words.songs}>
              <strong>{words.songs}</strong>
              {found.map((each, at) => option(at, <SongLines site={site} found={each} />))}
            </div>
          )}
          {guides.length > 0 && (
            // biome-ignore lint/a11y/useSemanticElements: a group of options, as a listbox holds
            <div role="group" aria-label={words.guides}>
              <strong>{words.guides}</strong>
              {guides.map((each, at) => option(found.length + at, <GuideLines found={each} />))}
            </div>
          )}
          {(songs === null || songs === "reading") && <p>{words.readingSongs}</p>}
          {songs === "failed" && <p>{words.songsFailed}</p>}
          {addresses.length === 0 && Array.isArray(songs) && <p>{words.nothingFound}</p>}
        </div>
      )}
    </search>
  );
}
