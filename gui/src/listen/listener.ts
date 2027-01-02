import type { Course, CourseLevel, Library, LibrarySong } from "./library";
import { FRAME_BITS, openings, peaksOf } from "./library";
import {
  FARTHEST,
  HIT_FRAMES_PER_SECOND,
  HIT_HOP,
  HIT_SIZE,
  HitMeter,
  MUSIC_FRAMES_PER_SECOND,
  MUSIC_HOP,
  MUSIC_SIZE,
  OpeningFinder,
  type Peak,
  PeakFinder,
  pairHash,
  RecentMusic,
  SAMPLE_RATE,
} from "./sound";

/** A song and when its music began, in seconds of what has been heard. */
interface Place {
  readonly song: number;
  readonly start: number;
}
export interface Guess extends Place {
  readonly score: number;
  /** The best other song's score. */
  readonly next: number;
}
export interface CourseScore {
  readonly level: CourseLevel;
  readonly score: number;
}
export type Settled = "chosen" | "possible" | "music" | "preview";
export interface Playing extends Place {
  readonly settled: Settled;
  readonly courses: readonly CourseScore[];
  readonly course: CourseLevel;
  /** Whether the hits tell the course from every other. */
  readonly courseSure: boolean;
  /** How clearly its music is heard at its place. */
  readonly agreement: number;
  readonly foundAt: number;
}
export interface Heard {
  readonly seconds: number;
  readonly drums: Guess | null;
  readonly music: Guess | null;
  /** The song last heard on the song select. */
  readonly preview: Place | null;
  /** When the music of the song chosen is due, from the cabinet's own sound for a choice. */
  readonly due: number | null;
  readonly chosen: number | null;
  readonly playing: Playing | null;
  /** Why the last play was left, until the next one is found. */
  readonly left: "ended" | "lost" | null;
}

const LAGS_PER_SECOND = 50;
const LAGS = 45 * LAGS_PER_SECOND;
const FRAMES_PER_LAG = HIT_FRAMES_PER_SECOND / LAGS_PER_SECOND;
const FEWEST_NOTES = 20;
const MUSIC_SECONDS = 30;
const START_ROOM = 1 << 17;

const DRUMS_ENOUGH = 10;
const DRUMS_AHEAD = 1.2;
const DRUMS_IN_A_ROW = 3;
const MUSIC_CLEAR = 14;
const MUSIC_AT_PLACE = 7;
const DRUMS_WITH_MUSIC = 5;
const DRUMS_WORTH_A_LOOK = 7;
const LOOKED_AT = 3;
const AGREES = 6;
const AGREES_CLEARLY = 7;
const AGREEMENT_SECONDS = 40;
const OPENING_SECONDS = 14;
const OPENING_CLEAR = 6.5;
const OPENING_OF_PREVIEW = 5;
const OPENING_AHEAD = 1.25;
/** A preview from so near a song's beginning cannot be told from the play itself. */
const PREVIEW_APART = 4;
const MIDWAY_LOOKED_AT = 6;
const MIDWAY_VOTES = 5;
const MIDWAY_CLEAR = 7.5;
const MIDWAY_AHEAD = 1.25;
const COURSE_SURE = 2;
const COURSE_DOUBTED = 1;
const COURSE_BETTER = 1.5;
const COURSE_ORDER: readonly CourseLevel[] = ["oni", "ura", "hard", "normal", "easy"];
const PREVIEW_KEPT_SECONDS = 120;
const LOST_SECONDS = 10;
const LOST_DRUMS = 3;
const LOST_MUSIC = 4;
const LOST_AGREEMENT = 3.5;
/** Sound lost on its way in makes a song seem to have begun earlier: its place is kept up with. */
const CREEP_FRAMES = 15;
const CREEP_SECONDS = 12;
const CREEP_BETTER = 1;
const CREEP_SAME = 0.03;
/** How much clearer the music must be at another place of the song for the play to move there. */
const MOVE_BETTER = 3;
const AGREES_WITH_PREVIEW = 5;
const DRUMS_PAST_PREVIEW = 8;
/** Music heard within these seconds is still going on. */
const STILL_SECONDS = 8;
const REFUSED_NEAR_SECONDS = 1;
const DECIDED_CLEAR = 13;
/** A song's music begins within this of when it is due. */
const DUE_WITHIN = 2.5;
const OPENING_WHEN_DUE = 4.5;
const DUE_FORGOTTEN_SECONDS = 20;
const CHOSEN_HEARD_SECONDS = 25;
/** A chosen song whose music is not heard by then was another one. */
const CHOSEN_UNHEARD_SECONDS = 22;

interface SearchedChart {
  readonly song: number;
  readonly lags: Uint16Array;
  readonly first: number;
}

/** The hits may come a little before or after the music's place, the same way all through a play. */
const HIT_SHIFTS: readonly number[] = [-4, -2, 0, 2, 4];
interface Tally {
  readonly sums: Float64Array;
  count: number;
}

/** Follows the songs of an arcade cabinet by the sound around the phone. */
export class Listener {
  readonly #library: Library;
  readonly #charts: SearchedChart[] = [];
  readonly #sums: Float32Array[] = [];
  readonly #finder = new PeakFinder(4, 8);
  readonly #meter = new HitMeter();
  readonly #recent = new RecentMusic();
  readonly #peaksOf = new Map<number, readonly Peak[]>();
  readonly #beginnings: OpeningFinder;
  readonly #previews: OpeningFinder;
  #begun: Place | null = null;
  #agreed: Place | null = null;
  #midway: Place | null = null;
  #previewed: Place | null = null;
  #samples = new Float32Array(SAMPLE_RATE * 8);
  #filled = 0;
  #dropped = 0;
  #musicFrame = 0;
  #hitFrame = 0;
  #lag = 0;
  #firstLag = 0;
  readonly #growth: number[] = [];
  readonly #smooth: number[] = [];
  readonly #hits: number[] = [];
  #peaks: Peak[] = [];
  #paired = 0;
  readonly #votes = new Map<number, number>();
  readonly #votesBySong: Float64Array;
  readonly #cast: number[][] = [];
  #casting: number[] = [];
  #seconds = 0;
  #inARow = 0;
  #rowOf: Place | null = null;
  #preview: (Place & { readonly at: number }) | null = null;
  #playing: Playing | null = null;
  #left: Heard["left"] = null;
  #silentFor = 0;
  #notBefore = Number.NEGATIVE_INFINITY;
  #refused: Place | null = null;
  #due: number | null = null;
  /** The song on the song select as the choice was made. */
  #chosen: number | null = null;
  /** The hits at each course's notes so far, each taken where the song stood at the time. */
  #tallies: Tally[] = [];
  #creepTo = 0;
  #talliedTo = 0;

  constructor(library: Library) {
    this.#library = library;
    this.#beginnings = new OpeningFinder(
      openings(library, () => 0, OPENING_SECONDS),
      OPENING_SECONDS,
    );
    this.#previews = new OpeningFinder(
      openings(library, ({ preview }) => preview, OPENING_SECONDS),
      OPENING_SECONDS,
    );
    this.#votesBySong = new Float64Array(library.songs.length);
    library.songs.forEach((song, index) => {
      for (const course of song.courses) {
        if (course.level !== "oni" && course.level !== "ura") {
          continue;
        }
        const first = course.times[0] as number;
        const lags = Uint16Array.from(course.times, (time) =>
          Math.min(65535, Math.round((time - first) * LAGS_PER_SECOND)),
        ).filter((lag) => lag < LAGS);
        this.#charts.push({ song: index, lags, first });
        this.#sums.push(new Float32Array(LAGS));
      }
    });
  }

  /** Takes the next samples; gives what is known once a second. */
  hear(samples: Float32Array): Heard | null {
    if (this.#filled + samples.length > this.#samples.length) {
      const keep = Math.max(MUSIC_SIZE, HIT_SIZE) + MUSIC_HOP;
      const from = Math.max(0, this.#filled - keep - SAMPLE_RATE);
      this.#samples.copyWithin(0, from, this.#filled);
      this.#filled -= from;
      this.#dropped += from;
    }
    this.#samples.set(samples, this.#filled);
    this.#filled += samples.length;
    const heard = this.#dropped + this.#filled;
    for (; this.#hitFrame * HIT_HOP + HIT_SIZE <= heard; this.#hitFrame++) {
      this.#hit(this.#meter.frame(this.#samples, this.#hitFrame * HIT_HOP - this.#dropped));
    }
    for (; this.#musicFrame * MUSIC_HOP + MUSIC_SIZE <= heard; this.#musicFrame++) {
      this.#finder.frame(this.#samples, this.#musicFrame * MUSIC_HOP - this.#dropped, this.#peaks);
      this.#recent.add(this.#finder.levels);
      this.#beginnings.add(this.#recent.latest);
      this.#previews.add(this.#recent.latest);
    }
    this.#vote();
    if (Math.floor(heard / SAMPLE_RATE) <= this.#seconds) {
      return null;
    }
    this.#seconds = Math.floor(heard / SAMPLE_RATE);
    return this.#judge();
  }

  /** Starts afresh after a time without sound, whatever went on meanwhile. */
  interrupted(): void {
    this.#leave("lost");
    this.#preview = null;
    this.#due = null;
    this.#chosen = null;
    this.#begun = null;
    this.#notBefore = Number.NEGATIVE_INFINITY;
    for (const keys of this.#cast) {
      keys.length = 0;
    }
    this.#casting = [];
    this.#votes.clear();
    this.#votesBySong.fill(0);
  }

  /** Leaves the play the player says is wrong, and recognises afresh. */
  again(): void {
    this.#refused = this.#playing;
    this.#leave("lost");
    this.#left = null;
    this.#notBefore = Number.NEGATIVE_INFINITY;
  }

  #hit(growth: number): void {
    this.#growth.push(growth);
    const middle = this.#growth.length - 5;
    if (middle < 0) {
      return;
    }
    let smooth = 0;
    for (let near = -4; near <= 4; near++) {
      smooth += (this.#growth[middle + near] ?? 0) * (1 - Math.abs(near) / 5);
    }
    this.#smooth.push(smooth);
    const from = Math.max(0, middle - 200);
    let sum = 0;
    let squares = 0;
    for (let i = from; i <= middle; i++) {
      const value = this.#smooth[i] as number;
      sum += value;
      squares += value * value;
    }
    const count = middle + 1 - from;
    const mean = sum / count;
    const spread = Math.sqrt(Math.max(0, squares / count - mean * mean) + 1e-3);
    this.#hits.push(Math.max(-3, Math.min(4, (smooth - mean) / spread)));
    while (Math.round(this.#lag * FRAMES_PER_LAG) < this.#hits.length) {
      this.#addLag(this.#hits[Math.round(this.#lag * FRAMES_PER_LAG)] as number);
    }
  }

  #addLag(value: number): void {
    const now = this.#lag++;
    const slot = now % LAGS;
    for (let c = 0; c < this.#charts.length; c++) {
      const sums = this.#sums[c] as Float32Array;
      const { lags } = this.#charts[c] as SearchedChart;
      sums[slot] = 0;
      const longest = now - this.#firstLag;
      for (let n = 0; n < lags.length; n++) {
        const lag = lags[n] as number;
        if (lag > longest) {
          break;
        }
        const start = slot - lag;
        const at = start < 0 ? start + LAGS : start;
        sums[at] = (sums[at] as number) + value;
      }
    }
  }

  #vote(): void {
    const { hashes, places } = this.#library;
    const settled = this.#musicFrame - 6;
    while (
      this.#paired < this.#peaks.length &&
      (this.#peaks[this.#paired] as Peak)[0] + FARTHEST <= settled
    ) {
      const first = this.#peaks[this.#paired] as Peak;
      for (let j = this.#paired + 1, made = 0; j < this.#peaks.length && made < 60; j++) {
        const second = this.#peaks[j] as Peak;
        if (second[0] - first[0] > FARTHEST) {
          break;
        }
        const hash = pairHash(first, second);
        if (hash < 0) {
          continue;
        }
        made++;
        for (let at = lowerBound(hashes, hash); hashes[at] === hash; at++) {
          const place = places[at] as number;
          const song = place >> FRAME_BITS;
          const key =
            song * START_ROOM + first[0] - (place & ((1 << FRAME_BITS) - 1)) + (1 << FRAME_BITS);
          this.#votes.set(key, (this.#votes.get(key) ?? 0) + 1);
          this.#votesBySong[song] = (this.#votesBySong[song] as number) + 1;
          this.#casting.push(key);
        }
      }
      this.#paired++;
    }
    if (this.#paired > 2000) {
      this.#peaks = this.#peaks.slice(this.#paired);
      this.#paired = 0;
    }
  }

  #forgetVotes(): void {
    this.#cast.push(this.#casting);
    this.#casting = [];
    if (this.#cast.length <= MUSIC_SECONDS) {
      return;
    }
    for (const key of this.#cast.shift() ?? []) {
      const left = (this.#votes.get(key) ?? 0) - 1;
      if (left <= 0) {
        this.#votes.delete(key);
      } else {
        this.#votes.set(key, left);
      }
      const song = Math.floor(key / START_ROOM);
      this.#votesBySong[song] = (this.#votesBySong[song] as number) - 1;
    }
  }

  #judge(): Heard {
    this.#forgetVotes();
    const [drums = null, ...others] = this.#bestByDrums();
    const places = this.#placesByMusic();
    const music = places[0] ?? null;
    const now = this.#seconds;
    const sure =
      drums !== null && drums.score >= DRUMS_ENOUGH && drums.score >= DRUMS_AHEAD * drums.next;
    this.#inARow =
      sure && this.#rowOf !== null && samePlace(drums, this.#rowOf)
        ? this.#inARow + 1
        : sure
          ? 1
          : 0;
    this.#rowOf = sure ? drums : null;
    if (
      this.#playing === null ||
      this.#playing.settled === "possible" ||
      this.#playing.settled === "chosen"
    ) {
      if (this.#inARow >= DRUMS_IN_A_ROW && drums !== null) {
        const place = this.#refine(drums);
        if (
          this.#playing === null ||
          (!samePlace(place, this.#playing) && place.song !== this.#playing.song)
        ) {
          this.#follow(place, "possible");
        }
      }
    }
    this.#listenForChoice();
    this.#listenForOpenings();
    if (this.#playing === null) {
      this.#listenMidway(places);
    }
    if (this.#playing === null && drums !== null) {
      this.#lookUp([drums, ...others]);
    }
    if (this.#playing !== null) {
      this.#moveTo(places);
      this.#keepUp(this.#playing);
    }
    return {
      seconds: now,
      drums,
      music,
      preview: this.#preview,
      due: this.#due,
      chosen: this.#chosen,
      playing: this.#playing,
      left: this.#playing === null ? this.#left : null,
    };
  }

  /** The cabinet's sound for a choice ends whatever was going on, and says when the music comes. */
  #listenForChoice(): void {
    const { points, lead } = this.#library.decided;
    const now = this.#seconds;
    const { score, start } = this.#recent.find(points, 2);
    const due = start + lead;
    if (score >= DECIDED_CLEAR && (this.#due === null || Math.abs(this.#due - due) > 1)) {
      if (this.#playing !== null && this.#playing.start < start) {
        this.#leave("ended");
      }
      this.#due = due;
      this.#chosen =
        this.#preview !== null && now - this.#preview.at < CHOSEN_HEARD_SECONDS
          ? this.#preview.song
          : null;
      this.#notBefore = due - DUE_WITHIN;
    } else if (this.#due !== null && now > this.#due + DUE_FORGOTTEN_SECONDS) {
      this.#due = null;
      this.#chosen = null;
    }
    if (this.#due !== null && this.#chosen !== null && this.#playing === null && now >= this.#due) {
      // Followed from its first moment; its music then confirms it, or another song takes over.
      this.#follow({ song: this.#chosen, start: this.#due }, "chosen");
      this.#chosen = null;
    }
  }

  /** Songs start at their beginning, and previews at their own place: those are looked for first. */
  #listenForOpenings(): void {
    const { songs } = this.#library;
    const now = this.#seconds;
    const preview = this.#previews.best(0);
    const clear =
      preview !== null &&
      preview.score >= OPENING_CLEAR &&
      preview.score >= OPENING_AHEAD * preview.next;
    const previewed = clear
      ? {
          song: preview.index,
          start: preview.start - (songs[preview.index] as LibrarySong).preview,
        }
      : null;
    if (previewed !== null && this.#previewed !== null && samePlace(previewed, this.#previewed)) {
      this.#preview = { ...previewed, at: now };
    }
    this.#previewed = previewed;
    const begun = this.#beginnings.best(Math.max(0, this.#notBefore));
    if (
      begun === null ||
      begun.score < OPENING_AHEAD * begun.next ||
      (clear && preview.score > begun.score)
    ) {
      this.#begun = null;
      return;
    }
    const place = { song: begun.index, start: begun.start };
    const awaited =
      this.#preview?.song === begun.index && now - this.#preview.at < PREVIEW_KEPT_SECONDS;
    const apart = (songs[begun.index] as LibrarySong).preview > PREVIEW_APART;
    const played = apart || this.#due !== null || this.#scoreOf(place, 0, now) >= DRUMS_WITH_MUSIC;
    // A play already followed gives way only once its own music is no longer heard.
    const held =
      this.#playing !== null &&
      (samePlace(place, this.#playing) ||
        this.#agreement(this.#playing, STILL_SECONDS) >= AGREES_WITH_PREVIEW);
    const again = this.#begun !== null && samePlace(place, this.#begun);
    const onTime = this.#due !== null && Math.abs(begun.start - this.#due) < DUE_WITHIN;
    const needed = onTime ? OPENING_WHEN_DUE : awaited ? OPENING_OF_PREVIEW : OPENING_CLEAR;
    if (!held && played && again && begun.score >= needed) {
      this.#follow(place, awaited ? "preview" : "music");
    }
    this.#begun = place;
  }

  /** A song already under way as listening began has its place told by its music alone. */
  #listenMidway(places: readonly Guess[]): void {
    const [first, second] = places
      .filter(({ score, start }) => score >= MIDWAY_VOTES && start >= this.#notBefore)
      .map((guess) => ({ guess, agreement: this.#agreement(guess, AGREEMENT_SECONDS) }))
      .sort((one, other) => other.agreement - one.agreement);
    const clear =
      first !== undefined &&
      first.agreement >= MIDWAY_CLEAR &&
      first.agreement >= MIDWAY_AHEAD * (second?.agreement ?? 0) &&
      this.#agreement(first.guess, STILL_SECONDS) >= AGREES_WITH_PREVIEW;
    const place = clear ? first.guess : null;
    if (place !== null && this.#midway !== null && samePlace(place, this.#midway)) {
      const { preview } = this.#library.songs[place.song] as LibrarySong;
      // Past where the preview begins only the drums tell a play from the song select.
      const needed = this.#seconds - place.start < preview ? 0 : DRUMS_PAST_PREVIEW;
      if (this.#scoreOf(place, 0, this.#seconds) >= needed) {
        this.#follow(place, "music");
      } else {
        this.#preview = { song: place.song, start: place.start, at: this.#seconds };
      }
    }
    this.#midway = place;
  }

  /** Looks for the music of the songs the drums point to, before the drums alone are sure. */
  #lookUp(guesses: readonly Guess[]): void {
    const heard = guesses
      .filter(({ score, start }) => score >= DRUMS_WORTH_A_LOOK && start >= this.#notBefore)
      .map((guess) => ({ guess, agreement: this.#agreement(guess, AGREEMENT_SECONDS) }))
      .sort((one, other) => other.agreement - one.agreement)[0];
    const agreed = heard !== undefined && heard.agreement >= AGREES_CLEARLY ? heard.guess : null;
    if (agreed !== null && this.#agreed !== null && samePlace(agreed, this.#agreed)) {
      this.#follow(this.#refine(agreed), "music");
    }
    this.#agreed = agreed;
  }

  #agreement({ song, start }: Place, seconds: number): number {
    let peaks = this.#peaksOf.get(song);
    if (peaks === undefined) {
      peaks = peaksOf(this.#library, song);
      this.#peaksOf.set(song, peaks);
    }
    return this.#recent.agreement(peaks, start, seconds).score;
  }

  /** Goes to another place of the same song where its music is far clearer. */
  #moveTo([first]: readonly Guess[]): void {
    const playing = this.#playing;
    if (
      playing === null ||
      first === undefined ||
      first.song !== playing.song ||
      first.score < MUSIC_CLEAR ||
      Math.abs(first.start - playing.start) < 0.35
    ) {
      return;
    }
    // What was heard before the play began was the song select's.
    const since = Math.min(AGREEMENT_SECONDS, this.#seconds - playing.start);
    const still = (place: Place) => this.#agreement(place, STILL_SECONDS);
    if (
      still(first) >= AGREES_WITH_PREVIEW &&
      still(first) > still(playing) &&
      this.#agreement(first, since) >= this.#agreement(playing, since) + MOVE_BETTER
    ) {
      this.#follow(first, "music");
    }
  }

  /** Where the song has begun by the music of the last seconds, when that says it clearly. */
  #creep({ song }: Place, start: number): number {
    const peaks = this.#peaksOf.get(song);
    if (peaks === undefined) {
      return start;
    }
    // A choice says when the music is due to half a second or so.
    const reach = this.#playing?.settled === "chosen" ? 2 * CREEP_FRAMES : CREEP_FRAMES;
    const near = this.#recent.agreement(peaks, start, CREEP_SECONDS, reach);
    const here = this.#recent.agreement(peaks, start, CREEP_SECONDS, 0);
    const better = near.score >= AGREES && near.score >= here.score + CREEP_BETTER;
    const again = Math.abs(near.start - this.#creepTo) < CREEP_SAME;
    this.#creepTo = better ? near.start : start;
    return better && again ? near.start : start;
  }

  #tally(courses: readonly Course[], start: number, now: number): void {
    const until = now - 0.2;
    courses.forEach(({ times }, i) => {
      const tally = this.#tallies[i] as Tally;
      for (const time of times) {
        const at = start + time;
        if (at >= until) {
          break;
        }
        if (at < this.#talliedTo || at < 0) {
          continue;
        }
        const middle = Math.round(at * HIT_FRAMES_PER_SECOND);
        HIT_SHIFTS.forEach((shift, k) => {
          tally.sums[k] = (tally.sums[k] as number) + (this.#hits[middle + shift] ?? 0);
        });
        tally.count++;
      }
    });
    this.#talliedTo = until;
  }

  #follow(place: Place, settled: Settled): void {
    const refused = this.#refused;
    if (
      refused?.song === place.song &&
      Math.abs(refused.start - place.start) < REFUSED_NEAR_SECONDS
    ) {
      return;
    }
    const { courses } = this.#library.songs[place.song] as LibrarySong;
    this.#tallies = courses.map(() => ({ sums: new Float64Array(HIT_SHIFTS.length), count: 0 }));
    this.#creepTo = place.start;
    this.#talliedTo = 0;
    const course = COURSE_ORDER.find((level) => courses.some((one) => one.level === level));
    this.#playing = {
      song: place.song,
      start: place.start,
      settled,
      courses: [],
      course: course ?? "oni",
      courseSure: false,
      agreement: 0,
      foundAt: this.#seconds,
    };
    this.#silentFor = 0;
    this.#left = null;
  }

  #keepUp(playing: Playing): void {
    const now = this.#seconds;
    const song = this.#library.songs[playing.song] as LibrarySong;
    const votes = this.#votesAt(playing);
    const agreement = this.#agreement(playing, AGREEMENT_SECONDS);
    let { settled, start } = playing;
    if (settled === "possible" || settled === "chosen") {
      if (votes.count >= MUSIC_AT_PLACE || agreement >= AGREES) {
        settled = "music";
      } else if (
        agreement >= AGREES_WITH_PREVIEW &&
        this.#preview?.song === playing.song &&
        now - this.#preview.at < PREVIEW_KEPT_SECONDS
      ) {
        settled = "preview";
      }
    }
    start = this.#creep(playing, start);
    this.#tally(song.courses, start, now);
    const courses = song.courses
      .map(({ level }, i) => {
        const { sums, count } = this.#tallies[i] as Tally;
        return { level, count, score: count < 8 ? 0 : Math.max(0, ...sums) / Math.sqrt(count) };
      })
      .sort((one, other) => other.score - one.score);
    const scoreOf = (level: CourseLevel) => courses.find((one) => one.level === level)?.score ?? 0;
    const first = courses[0] as CourseScore;
    // Another course is shown only once it is clearly the better one, so the screen does not waver.
    const told = courses.every(({ count }) => count >= 8);
    const changed = told && first.score - scoreOf(playing.course) >= COURSE_BETTER;
    const course = changed ? first.level : playing.course;
    const others = courses.filter(({ level }) => level !== course).map(({ score }) => score);
    const ahead = scoreOf(course) - Math.max(0, ...others);
    const courseSure =
      told && ahead >= (playing.courseSure && !changed ? COURSE_DOUBTED : COURSE_SURE);
    this.#playing = { ...playing, settled, start, courses, course, courseSure, agreement };
    const top = song.courses.find(({ level }) => level === course) as Course;
    const recent = top.times.filter((time) => start + time > now - 15 && start + time < now).length;
    const quiet =
      recent >= 15 &&
      this.#scoreCourse(top, start, now - 15, now) < LOST_DRUMS &&
      votes.count < LOST_MUSIC &&
      this.#agreement(playing, 15) < LOST_AGREEMENT;
    this.#silentFor = quiet ? this.#silentFor + 1 : 0;
    const last = Math.max(...song.courses.map((course) => course.times.at(-1) ?? 0));
    if (settled === "chosen" && now - start > CHOSEN_UNHEARD_SECONDS) {
      this.#leave("lost");
      return;
    }
    if (now - start > last + 3) {
      this.#leave("ended");
    } else if (this.#silentFor >= LOST_SECONDS) {
      this.#leave("lost");
    }
  }

  #leave(why: "ended" | "lost"): void {
    this.#playing = null;
    this.#preview =
      why === "ended" && this.#preview !== null && this.#seconds - this.#preview.at < 20
        ? this.#preview
        : null;
    this.#left = why;
    this.#notBefore = this.#seconds - 5;
    this.#firstLag = this.#lag;
    for (const sums of this.#sums) {
      sums.fill(0);
    }
    this.#inARow = 0;
  }

  /** The hits at a chart's notes, for the best place within the lags kept. */
  #bestByDrums(): readonly Guess[] {
    const best = new Float32Array(this.#library.songs.length);
    const starts = new Float64Array(this.#library.songs.length);
    const oldest = Math.max(this.#firstLag, this.#lag - LAGS + 1);
    for (let c = 0; c < this.#charts.length; c++) {
      const { lags, song, first } = this.#charts[c] as SearchedChart;
      const sums = this.#sums[c] as Float32Array;
      let count = 0;
      for (let start = this.#lag - 1; start >= oldest; start--) {
        const age = this.#lag - 1 - start;
        while (count < lags.length && (lags[count] as number) <= age) {
          count++;
        }
        if (count < FEWEST_NOTES) {
          continue;
        }
        const score = (sums[start % LAGS] as number) / Math.sqrt(count);
        if (score > (best[song] as number)) {
          best[song] = score;
          starts[song] = start / LAGS_PER_SECOND - first;
        }
      }
    }
    return topGuesses(best, starts, LOOKED_AT);
  }

  #placesByMusic(): readonly Guess[] {
    const best = new Float32Array(this.#library.songs.length);
    const starts = new Float64Array(this.#library.songs.length);
    for (const [key, count] of this.#votes) {
      if (count < 3) {
        continue;
      }
      const score = count + Math.max(this.#votes.get(key - 1) ?? 0, this.#votes.get(key + 1) ?? 0);
      const song = Math.floor(key / START_ROOM);
      if (score > (best[song] as number)) {
        best[song] = score;
        starts[song] = ((key % START_ROOM) - (1 << FRAME_BITS)) / MUSIC_FRAMES_PER_SECOND;
      }
    }
    return topGuesses(best, starts, MIDWAY_LOOKED_AT);
  }

  #votesAt({ song, start }: Place): { readonly count: number; readonly start: number } {
    const middle = Math.round(start * MUSIC_FRAMES_PER_SECOND);
    let [count, at] = [0, middle];
    for (let frame = middle - 3; frame <= middle + 3; frame++) {
      const key = song * START_ROOM + frame + (1 << FRAME_BITS);
      const here = this.#votes.get(key) ?? 0;
      const both = here + (this.#votes.get(key + 1) ?? 0);
      if (both > count) {
        count = both;
        at = frame + (both - here) / both;
      }
    }
    return { count, start: at / MUSIC_FRAMES_PER_SECOND };
  }

  #scoreOf({ song, start }: Place, from: number, to: number): number {
    const { courses } = this.#library.songs[song] as LibrarySong;
    return Math.max(...courses.map((course) => this.#scoreCourse(course, start, from, to)));
  }

  #scoreCourse(course: Course, start: number, from: number, to: number): number {
    let best = 0;
    for (let shift = -4; shift <= 4; shift += 2) {
      let [sum, count] = [0, 0];
      for (const time of course.times) {
        const at = start + time;
        if (at >= to) {
          break;
        }
        const hit = this.#hits[Math.round(at * HIT_FRAMES_PER_SECOND) + shift];
        if (at >= from && hit !== undefined) {
          sum += hit;
          count++;
        }
      }
      best = Math.max(best, count < 8 ? 0 : sum / Math.sqrt(count));
    }
    return best;
  }

  /** The place to a hundredth of a second, where the drums found it to two. */
  #refine(place: Place): Place {
    const { courses } = this.#library.songs[place.song] as LibrarySong;
    let [best, start] = [0, place.start];
    for (let shift = -4; shift <= 4; shift++) {
      for (const course of courses) {
        const at = place.start + shift / HIT_FRAMES_PER_SECOND;
        let sum = 0;
        for (const time of course.times) {
          sum += this.#hits[Math.round((at + time) * HIT_FRAMES_PER_SECOND)] ?? 0;
        }
        const score = sum / Math.sqrt(course.times.length);
        if (score > best) {
          [best, start] = [score, at];
        }
      }
    }
    return { song: place.song, start };
  }
}

function samePlace(one: Place, other: Place): boolean {
  return one.song === other.song && Math.abs(one.start - other.start) < 0.15;
}

/** The best songs, each with the score of the best one after it. */
function topGuesses(best: Float32Array, starts: Float64Array, count: number): readonly Guess[] {
  const order: number[] = [];
  best.forEach((score, song) => {
    if (score <= 0) {
      return;
    }
    const at = order.findIndex((other) => (best[other] as number) < score);
    order.splice(at < 0 ? order.length : at, 0, song);
    order.length = Math.min(order.length, count + 1);
  });
  return order.slice(0, count).map((song, i) => ({
    song,
    score: best[song] as number,
    next: best[order[i + 1] ?? -1] ?? 0,
    start: starts[song] as number,
  }));
}

function lowerBound(sorted: Uint32Array, value: number): number {
  let [low, high] = [0, sorted.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if ((sorted[middle] as number) < value) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return low;
}
