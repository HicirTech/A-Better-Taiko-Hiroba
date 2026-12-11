import { type Difficulty, HIROBA_LANG, nameLanguage, shownName } from "@abth/core";
import type { Translator } from "@abth/i18n";
import { Box, Stack, Typography } from "@mui/material";
import { useState } from "react";
import type { SystemShare } from "../platform";
import { GENRE_COLOUR, GENRE_LABEL } from "../shared/song-catalogue/genre-look";
import type { ListedSong } from "../shared/song-catalogue/use-song-catalogue";
import { LabelChip } from "../ui/label-chip";
import type { ModalLook } from "../ui/large-modal";
import { StatusNote } from "../ui/status-note";
import { ChartDensitySection, masterOf } from "./chart-density";
import { ChartPictures } from "./chart-pictures";
import type { ChartPort } from "./chart-port";
import { ChartViewer, type ShownChart } from "./chart-viewer";
import { bpmText } from "./song-facts";
import type { SongReads } from "./use-song-reads";

/** One empty list for a chart with no facts, so its pictures are not asked for at every render. */
const NO_IMAGES: readonly string[] = [];

function otherNames(song: ListedSong, shown: string): { text: string; lang: string }[] {
  const names = [song.title, song.titleEn, song.titleZh].filter(
    (name): name is string => name !== null && name !== shown,
  );
  return [...new Set(names)].map((text) => ({ text, lang: nameLanguage(song, text) }));
}

/** Notes per second as taiko.wiki's own average is shown: two decimals. */
const averageText = (value: number, locale: Translator["locale"]) =>
  new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    value,
  );

/** A song's page of its details: its names, artists, genres and tempo, and the chart chosen. */
export function SongPanel({
  song,
  chart,
  reads,
  port,
  share,
  touchFirst,
  modalLook,
  i18n,
}: {
  readonly song: ListedSong;
  readonly chart: Difficulty | null;
  readonly reads: SongReads;
  readonly port: ChartPort;
  readonly share: SystemShare;
  readonly touchFirst: boolean;
  readonly modalLook: ModalLook;
  readonly i18n: Translator;
}) {
  const { t, locale } = i18n;
  const [viewing, setViewing] = useState<ShownChart | null>(null);
  const name = shownName(song, locale);
  const facts = chart === null ? null : song.charts[chart];
  const chartDensity = chart === null ? undefined : reads.density.read?.[chart];
  const differs =
    chartDensity !== undefined &&
    facts !== null &&
    facts.maxCombo !== null &&
    masterOf(chartDensity).notes !== facts.maxCombo;
  return (
    <>
      <Stack spacing={2}>
        <Box>
          {otherNames(song, name).map(({ text, lang }) => (
            <Typography key={text} lang={lang} variant="body2" color="textSecondary">
              {text}
            </Typography>
          ))}
          {song.artists.length > 0 && (
            <Typography id="song-details-artists" lang={HIROBA_LANG} sx={{ mt: 0.5 }}>
              {song.artists.join(", ")}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
          {song.genres.map((genre) => (
            <LabelChip key={genre} label={t(GENRE_LABEL[genre])} fill={GENRE_COLOUR[genre]} />
          ))}
          {song.bpm !== null && (
            <Typography id="song-details-bpm" variant="body2" sx={{ fontWeight: "fontWeightBold" }}>
              {t("song.bpm", { bpm: bpmText(song.bpm) })}
            </Typography>
          )}
        </Box>
        {facts !== null && (
          <Typography id="song-details-facts" variant="body2" color="textSecondary">
            {[
              facts.maxCombo !== null && t("details.maxCombo", { count: facts.maxCombo }),
              facts.maxCombo !== null &&
                facts.playTime !== null &&
                t("details.averageDensity", {
                  value: averageText(facts.maxCombo / facts.playTime, locale),
                }),
              facts.branched && t("details.branched"),
            ]
              .filter(Boolean)
              .join(" · ")}
          </Typography>
        )}
        {chart !== null && (
          <ChartDensitySection
            state={reads.density}
            density={chartDensity}
            maxCombo={facts?.maxCombo ?? null}
            i18n={i18n}
          />
        )}
        {chart !== null ? (
          <ChartPictures
            key={chart}
            songNo={song.songNo}
            difficulty={chart}
            images={facts?.images ?? NO_IMAGES}
            source={reads.source}
            differs={differs}
            branched={facts?.branched ?? false}
            tja={reads.readTja}
            generation={reads.generation}
            port={port}
            i18n={i18n}
            onOpen={setViewing}
          />
        ) : (
          <StatusNote id="song-details-no-picture">{t("details.noPicture")}</StatusNote>
        )}
      </Stack>
      <ChartViewer
        chart={viewing}
        share={share}
        touchFirst={touchFirst}
        modalLook={modalLook}
        i18n={i18n}
        onClose={() => setViewing(null)}
      />
    </>
  );
}
