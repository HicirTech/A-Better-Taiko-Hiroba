import {
  type ChartDensity,
  DIFFICULTIES,
  type Difficulty,
  HIROBA_LANG,
  type NoteDensity,
  nameLanguage,
  type SongDensityRead,
  shownName,
} from "@abth/core";
import { type CSSProperties, useEffect, useState } from "react";
import {
  DIFFICULTY_COLOUR,
  DIFFICULTY_LABEL,
  GENRE_COLOUR,
  GENRE_LABEL,
} from "../../gui/src/shared/song-catalogue/genre-look";
import {
  chartPicture,
  isPictureAbsent,
  readDensities,
  type SiteSong,
  tempoText,
} from "./song-list";
import type { Site } from "./words";

const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.round(seconds) % 60).padStart(2, "0")}`;

const shownLine = (density: ChartDensity): NoteDensity =>
  density.branched ? density.lines.master : density.line;

function DensityChart({
  site: { t },
  density,
}: {
  readonly site: Site;
  readonly density: NoteDensity;
}) {
  const { notes, perSecond, seconds } = density;
  const top = Math.max(1, ...perSecond);
  const width = Math.max(1, perSecond.length - 1);
  const line = perSecond.map((count, at) => `${at},${top - count}`).join(" ");
  const average = (notes / Math.max(1, seconds)).toFixed(2);
  return (
    <figure>
      <figcaption>
        <strong>{t("details.density")}</strong> {t("details.densityPeak", { value: top })} ·{" "}
        {t("details.averageDensity", { value: average })}
      </figcaption>
      <svg
        viewBox={`0 0 ${width} ${top}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={t("details.density")}
      >
        <polygon points={`0,${top} ${line} ${width},${top}`} />
        <polyline points={line} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="axis" aria-hidden>
        <span>0:00</span>
        <span>{clock(seconds)}</span>
      </div>
    </figure>
  );
}

/** The sites ABTH CDN borrows pictures from, by what their readers call them. */
const PICTURE_SITES: Readonly<Record<string, string>> = {
  "cdn.wikiwiki.jp": "太鼓の達人 譜面とかWiki",
  "file.taiko.wiki": "taiko.wiki",
};

/** In the picture's place: there is none, or it did not come and can be asked for again. */
function ChartMissing({
  site: { words, t },
  absent,
  onRetry,
}: {
  readonly site: Site;
  readonly absent: boolean;
  readonly onRetry: () => void;
}) {
  if (absent) {
    return <p className="note">{t("details.noPicture")}</p>;
  }
  return (
    <div role="alert">
      <p>{t("details.pictureFailed")}</p>
      <button type="button" className="button" onClick={onRetry}>
        {words.retry}
      </button>
    </div>
  );
}

export function SongDetails({ site, song }: { readonly site: Site; readonly song: SiteSong }) {
  const { locale, words, t } = site;
  const charts = DIFFICULTIES.filter((difficulty) => song.levels[difficulty] !== null);
  const [difficulty, setDifficulty] = useState<Difficulty>(
    song.levels.oni === null ? (charts.at(-1) ?? "oni") : "oni",
  );
  const [densities, setDensities] = useState<SongDensityRead | null | "reading">("reading");
  const [unshown, setUnshown] = useState<{ picture: string; absent: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a retry reads them again.
  useEffect(() => {
    let current = true;
    readDensities(song.songNo)
      .catch(() => null)
      .then((read) => current && setDensities(read));
    return () => {
      current = false;
    };
  }, [song.songNo, attempt]);

  const name = shownName(song, locale);
  const facts = song.facts[difficulty];
  const read = densities === "reading" || densities === null ? undefined : densities[difficulty];
  const density = read === undefined ? null : shownLine(read);
  const picture = chartPicture(song.songNo, difficulty);
  return (
    <article className="song">
      <header>
        <h1 lang={nameLanguage(song, name)}>{name}</h1>
        {name !== song.title && <p lang={HIROBA_LANG}>{song.title}</p>}
        <p lang={HIROBA_LANG}>{song.artists.join("、")}</p>
        <p className="tags">
          {song.genres.map((genre) => (
            <span key={genre} style={{ borderColor: GENRE_COLOUR[genre] }}>
              {t(GENRE_LABEL[genre])}
            </span>
          ))}
          {song.left && <span>{words.gone}</span>}
        </p>
      </header>
      <fieldset className="courses" aria-label={words.difficulty}>
        {charts.map((each) => (
          <button
            type="button"
            key={each}
            aria-pressed={each === difficulty}
            style={{ "--course": DIFFICULTY_COLOUR[each] } as CSSProperties}
            onClick={() => setDifficulty(each)}
          >
            <span>{t(DIFFICULTY_LABEL[each])}</span>
            <b>★{song.levels[each]}</b>
          </button>
        ))}
      </fieldset>
      <div className="facts">
        <dl>
          <div>
            <dt>BPM</dt>
            <dd>{song.bpm === null ? "—" : tempoText(song.bpm)}</dd>
          </div>
          <div>
            <dt>{words.maxCombo}</dt>
            <dd>{facts?.maxCombo ?? "—"}</dd>
          </div>
          <div>
            <dt>{words.length}</dt>
            <dd>{facts?.playTime == null ? "—" : clock(facts.playTime)}</dd>
          </div>
          <div>
            <dt>{words.branches}</dt>
            <dd>{facts?.branched == null ? "—" : facts.branched ? words.yes : words.no}</dd>
          </div>
        </dl>
        {density !== null && <DensityChart site={site} density={density} />}
      </div>
      {unshown?.picture === picture ? (
        <ChartMissing
          site={site}
          absent={unshown.absent}
          onRetry={() => {
            setUnshown(null);
            setAttempt(attempt + 1);
          }}
        />
      ) : (
        <figure>
          <img
            key={picture}
            className="chart"
            src={picture}
            width="816"
            alt={words.chartPicture(name, t(DIFFICULTY_LABEL[difficulty]))}
            onError={() => {
              isPictureAbsent(picture).then((absent) => setUnshown({ picture, absent }));
            }}
          />
          {facts?.pictureFrom !== undefined && (
            <figcaption className="note">
              <a href={facts.pictureFrom}>
                {words.pictureFrom(PICTURE_SITES[new URL(facts.pictureFrom).host] ?? "")}
              </a>
            </figcaption>
          )}
        </figure>
      )}
    </article>
  );
}
