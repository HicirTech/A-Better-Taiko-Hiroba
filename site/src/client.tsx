import { detectLocale } from "@abth/i18n";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { keepLanguage } from "./language";
import { SiteSearch } from "./site-search";
import { SongDetails } from "./song-details";
import { readSongList, type SiteSong } from "./song-list";
import { siteIn } from "./words";

const site = siteIn(detectLocale([document.documentElement.lang]));

const songNoShown = (): string => window.location.hash.slice(1);

/** The song the address names, followed as the search picks another. */
function ShownSong({ songs }: { readonly songs: readonly SiteSong[] }) {
  const [songNo, setSongNo] = useState(songNoShown);
  useEffect(() => {
    const follow = () => {
      setSongNo(songNoShown());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);
  const song = songs.find((each) => each.songNo === songNo);
  return song === undefined ? (
    <p className="note">{site.words.noSong}</p>
  ) : (
    <SongDetails site={site} key={songNo} song={song} />
  );
}

const search = document.getElementById("site-search-bar");
if (search !== null) {
  // Words typed, and the cursor, from before this script came are kept.
  const early = search.querySelector("input");
  const wasFocused = early !== null && early === document.activeElement;
  const root = createRoot(search);
  flushSync(() => root.render(<SiteSearch site={site} typed={early?.value ?? ""} />));
  if (wasFocused) {
    search.querySelector("input")?.focus();
  }
}
const song = document.getElementById("song");
if (song !== null) {
  const root = createRoot(song);
  readSongList().then(
    (songs) => root.render(<ShownSong songs={songs} />),
    () => root.render(<p className="note">{site.words.songFailed}</p>),
  );
}

// The guides' menu stands beside the page on a wide window, and folds away above it on a phone.
if (window.matchMedia("(max-width: 860px)").matches) {
  document.querySelector(".menu")?.removeAttribute("open");
}

for (const link of document.querySelectorAll<HTMLAnchorElement>("a[data-locale]")) {
  link.addEventListener("click", () => {
    keepLanguage(link.dataset.locale ?? "");
    // The same song, or the same part of a guide, in the other language.
    link.hash = window.location.hash;
  });
}
