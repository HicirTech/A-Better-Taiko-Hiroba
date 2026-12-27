import { nameLanguage, searchSongs } from "@abth/core";
import type { Translator } from "@abth/i18n";
import {
  Box,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import {
  type ReactNode,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ListenMode } from "../listen/listen-mode";
import type { ShownDifficulty } from "../shared/song-catalogue/shown-difficulty";
import { lookOfCatalogue } from "../shared/song-catalogue/song-look";
import type { SongCatalogue } from "../shared/song-catalogue/use-song-catalogue";
import { type PickerEntry, PickerList } from "../songs/picker-list";
import { SongDetails, type SongDetailsSetting } from "../songs/song-details";
import { bpmText } from "../songs/song-facts";
import { SongListFailed } from "../songs/song-list-failed";
import { useSongDetails } from "../songs/use-song-details";
import { OnScreenBackContext, useBackLeaves } from "../ui/back-closers";
import { FrameTop, PAGE_HEIGHT } from "../ui/frame-top";
import { CloseIcon, HearingIcon, HistoryIcon } from "../ui/icons";
import { OperationSnackbar } from "../ui/operation-snackbar";
import { ProgressBar } from "../ui/progress-bar";
import { LONG_HOLD_MS } from "../ui/pull-gesture";
import { SearchField } from "../ui/search-field";
import { SectionCard } from "../ui/section-card";
import { StatusNote } from "../ui/status-note";
import { useOperationNote } from "../ui/use-operation-note";
import type { KeptSearches } from "./use-kept-searches";

// A search with nothing found fills the window's page, so its words stand in the middle of it.
const FILLS_THE_PAGE = {
  display: "flex",
  flexDirection: "column",
  minHeight: PAGE_HEIGHT,
} as const;

export interface SongSearchProps {
  readonly catalogue: SongCatalogue;
  readonly songDetails: SongDetailsSetting;
  readonly touchFirst: boolean;
  /** The window is wide enough for the side panel. */
  readonly wide: boolean;
  /** The difficulty whose level the songs show in front of the others. */
  readonly shownDifficulty: ShownDifficulty;
  /** The searches kept on this device, offered before a query is typed. */
  readonly keptSearches: KeptSearches;
  readonly i18n: Translator;
  /** The first time the search opens, so the song list is read only once someone looks. */
  readonly onOpen: () => void;
  /** Whether the search stands open, as it opens and closes: a long hold then reads the list. */
  readonly onOpenChange?: ((open: boolean) => void) | undefined;
  /** At the band's right, after the field: the page's own button, slid aside while searching. */
  readonly end?: ReactNode;
  /** The page under the search, told whether the search stands in for it. */
  readonly children: (searching: boolean) => ReactNode;
}

/** The songs searched for by name, the searches made before, and a song's details. */
export function SongSearch({
  catalogue,
  songDetails,
  touchFirst,
  wide,
  shownDifficulty,
  keptSearches,
  i18n,
  onOpen,
  onOpenChange,
  end,
  children,
}: SongSearchProps) {
  const { t, locale } = i18n;
  const [active, setActive] = useState(false);
  const { shown: backShown } = useContext(OnScreenBackContext);
  const [query, setQuery] = useState("");
  const [listening, setListening] = useState(false);
  const recent = keptSearches.searches;
  const details = useSongDetails(
    catalogue.songs,
    songDetails.keeping,
    catalogue.state,
    songDetails.scores.view !== null,
  );
  // Details left open need the list, which the Overview reads only once the search opens.
  const { waiting } = details;
  useEffect(() => {
    if (waiting) {
      onOpen();
    }
  }, [waiting, onOpen]);
  const input = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query);

  const activate = () => {
    if (!active) {
      setActive(true);
      onOpen();
      catalogue.readIfFailed();
    }
  };
  const leave = () => {
    setActive(false);
    setQuery("");
    input.current?.blur();
  };
  useBackLeaves(active, leave);
  useEffect(() => {
    onOpenChange?.(active);
    return () => onOpenChange?.(false);
  }, [active, onOpenChange]);
  // Each read of the whole list asked for is said at the window's foot as it ends.
  const listRead = useOperationNote(catalogue.wholeRead);
  const open = (songNo: string) => {
    keptSearches.remember(query);
    details.open(songNo, null, "song");
  };

  const entries = useMemo<readonly PickerEntry[]>(
    () =>
      deferred.trim() === ""
        ? []
        : searchSongs(catalogue.list, deferred, locale).map(({ song, shown, other }) => ({
            look: lookOfCatalogue(song, locale),
            shown,
            other: other === null ? null : { marked: other, lang: nameLanguage(song, other.text) },
            detail: song.bpm === null ? undefined : t("song.bpm", { bpm: bpmText(song.bpm) }),
          })),
    [catalogue.list, deferred, locale, t],
  );

  const searched = catalogue.state === "ready" && query.trim() !== "";
  // The kept list stays in use while it is read again, so the bar stands over it.
  const rereading = catalogue.state === "ready" && catalogue.status.phase === "reading";
  const seconds = LONG_HOLD_MS / 1000;
  // Only the songs found come in a frame; the searches kept and the notes stand as they are.
  const framed = searched && entries.length > 0;
  let panel: ReactNode;
  if (catalogue.state === "loading") {
    panel = <ProgressBar id="song-search-loading" label={t("picker.loading")} />;
  } else if (catalogue.state === "failed") {
    panel = <SongListFailed id="song-search" catalogue={catalogue} i18n={i18n} />;
  } else if (!searched) {
    panel =
      recent.length === 0 ? null : (
        <List id="song-search-recent" disablePadding>
          {recent.map((one) => (
            <ListItem
              key={one}
              disablePadding
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label={t("search.forget", { query: one })}
                  onClick={() => keptSearches.forget(one)}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              }
            >
              <ListItemButton onClick={() => setQuery(one)}>
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <HistoryIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText primary={one} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      );
  } else if (entries.length === 0) {
    panel = (
      <StatusNote id="song-search-none" fill>
        {t("picker.none")}
        <Box component="span" id="song-search-new-song" sx={{ display: "block", mt: 1 }}>
          {touchFirst
            ? t("search.newSongPull", { seconds })
            : t("search.newSongHold", { button: t("profile.readAgain"), seconds })}
        </Box>
      </StatusNote>
    );
  } else {
    panel = (
      <PickerList
        idPrefix="song-search"
        entries={entries}
        shownDifficulty={shownDifficulty}
        i18n={i18n}
        many={null}
        onActivate={open}
      />
    );
  }

  return (
    <>
      {/* Still mounted while slid aside, so a note the button put at the foot stays. */}
      <FrameTop wide={wide} touchFirst={touchFirst} end={end} endShown={!active}>
        <SearchField
          id="song-search"
          query={query}
          i18n={i18n}
          inputRef={input}
          onQuery={(next) => {
            // Typing opens the search too: a window without the focus sends no focus event.
            activate();
            setQuery(next);
          }}
          onFocus={activate}
          onLeave={active && !backShown ? leave : undefined}
          onSubmit={() => keptSearches.remember(query)}
          hint={recent.length === 0 ? t("picker.searchHint") : undefined}
          end={
            <IconButton
              id="song-search-listen"
              aria-label="听歌识曲"
              onClick={() => setListening(true)}
            >
              <HearingIcon />
            </IconButton>
          }
        />
      </FrameTop>
      {active && rereading && (
        <Box sx={{ mb: 2 }}>
          <ProgressBar id="song-search-reading" label={t("search.readingList")} />
        </Box>
      )}
      {active &&
        panel !== null &&
        (framed ? (
          <SectionCard id="song-search-panel" flush sx={{ py: 1 }}>
            {panel}
          </SectionCard>
        ) : (
          <Box id="song-search-panel" sx={searched ? FILLS_THE_PAGE : undefined}>
            {panel}
          </Box>
        ))}
      {children(active)}
      <ListenMode open={listening} onClose={() => setListening(false)} />
      <SongDetails
        {...songDetails}
        opened={details.opened}
        song={details.song}
        onClose={details.close}
        onShown={details.keep}
      />
      {listRead.said !== null && (
        <OperationSnackbar
          id="song-search-list-read"
          {...listRead.snackbar}
          outcome={listRead.said.failure === null ? "read" : "failed"}
          message={
            listRead.said.failure === null
              ? t("search.listRead")
              : `${t("picker.failed")} ${t("failure.code", { code: listRead.said.failure })}`
          }
        />
      )}
    </>
  );
}
