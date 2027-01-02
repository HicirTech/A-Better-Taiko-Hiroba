import { useCallback, useEffect, useRef, useState } from "react";

import { ListenLog } from "./listen-log";
import type { FromWorker, ToWorker } from "./listen-worker";
import { keepsSessions, type SessionFiles, sessionFiles } from "./session-files";
import { stayAwake } from "./stay-awake";
import { readByWorklet, readsTracks, readTrack, type TrackSound } from "./track-sound";

const BEGAN_GROWS = 0.0005;
const FOLDER = new URL("listen/", document.baseURI).href;

export interface Listening {
  readonly state: "starting" | "listening" | "refused";
  readonly fault: string;
  readonly last: FromWorker | null;
  /** The loudest sample of late, 0 to 1. */
  readonly level: () => number;
  /** How many seconds have been heard by this moment. */
  readonly clock: () => number;
  readonly again: () => void;
  /** Puts something the player did into the log. */
  readonly note: (line: string) => void;
  /** Whether this visit's sound is kept, or why it could not be. */
  readonly recording: "off" | "on" | `failed: ${string}`;
  /** Hands out the visit's files, or copies the log where none are kept. */
  readonly send: () => Promise<void>;
}

/** The microphone, listened to while the mode is open. */
export function useListening(): Listening {
  const [state, setState] = useState<Listening["state"]>("starting");
  const [fault, setFault] = useState("");
  const [last, setLast] = useState<FromWorker | null>(null);
  const worker = useRef<Worker | null>(null);
  const loud = useRef(0);
  // The page's time at which hearing began: chunks come late, never early, so the least holds. It
  // may grow by a little each chunk, as sound that was lost leaves the song further on.
  const began = useRef(Number.POSITIVE_INFINITY);
  const beganFirst = useRef(Number.POSITIVE_INFINITY);
  const [kept] = useState(() => new ListenLog());
  const [recording, setRecording] = useState<Listening["recording"]>("off");
  const files = useRef<SessionFiles | null>(null);
  const say = useCallback(
    (line: string) => {
      kept.add(line);
      files.current?.log(line);
    },
    [kept],
  );

  useEffect(() => {
    let over = false;
    let stop = () => {};
    let sleep = () => {};
    const listener = new Worker(new URL("./listen-worker.ts", import.meta.url), { type: "module" });
    worker.current = listener;
    const tell = (message: ToWorker) => listener.postMessage(message);
    listener.onmessage = ({ data }: MessageEvent<FromWorker>) => {
      if (data.heard === null) {
        setState("listening");
        return;
      }
      const lost = Math.round((began.current - beganFirst.current) * 1000);
      say(`${lineOf(data)} | lost ${lost}ms`);
      setLast(data);
    };
    listener.onerror = (event) => {
      setFault(event.message);
      setState("refused");
    };
    const open = async () => {
      if (await keepsSessions()) {
        files.current = sessionFiles((reason) => {
          kept.add(`files: ${reason}`);
          setRecording(`failed: ${reason}`);
        });
      }
      say(`--- window ${innerWidth}x${innerHeight} ${foldOf()}`);
      if (!over) {
        sleep = stayAwake(say);
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      let close = () => {};
      stop = () => {
        files.current?.close();
        close();
        for (const track of stream.getTracks()) {
          track.stop();
        }
      };
      if (over) {
        stop();
        return;
      }
      if (files.current !== null) {
        files.current.record(stream);
        setRecording("on");
      }
      const track = stream.getAudioTracks()[0] as MediaStreamTrack;
      say(
        `${new Date().toISOString()} ${navigator.userAgent} ${readsTracks() ? "track" : "worklet"} ${JSON.stringify(track.getSettings())}`,
      );
      let samplesHeard = 0;
      const take = ({ samples, rate, filledSeconds, awaySeconds }: TrackSound) => {
        if (samplesHeard === 0) {
          say(`first sound ${new Date().toISOString()} rate ${rate}`);
          tell({ kind: "start", folder: FOLDER, rate });
        }
        if (awaySeconds > 0) {
          say(`away ${Math.round(awaySeconds)}s`);
          began.current = Number.POSITIVE_INFINITY;
          tell({ kind: "interrupted" });
        }
        if (filledSeconds > 0) {
          say(`missing ${Math.round(filledSeconds * 1000)}ms`);
        }
        samplesHeard += samples.length;
        began.current = Math.min(
          began.current + BEGAN_GROWS,
          performance.now() / 1000 - samplesHeard / rate,
        );
        beganFirst.current = Math.min(beganFirst.current, began.current);
        loud.current = Math.max(
          loud.current * 0.9,
          samples.reduce((top, sample) => Math.max(top, Math.abs(sample)), 0),
        );
        tell({ kind: "sound", samples });
      };
      close = readsTracks()
        ? readTrack(track, take, (reason) => {
            setFault(reason);
            setState("refused");
          })
        : await readByWorklet(stream, `${FOLDER}microphone.js`, take);
    };
    open().catch((error: unknown) => {
      setFault(String(error));
      setState("refused");
    });
    const resized = () => say(`window ${innerWidth}x${innerHeight} ${foldOf()}`);
    addEventListener("resize", resized);
    return () => {
      over = true;
      sleep();
      stop();
      listener.terminate();
      removeEventListener("resize", resized);
      kept.save();
    };
  }, [kept, say]);

  return {
    state,
    fault,
    last,
    level: useCallback(() => loud.current, []),
    clock: useCallback(() => performance.now() / 1000 - began.current, []),
    again: useCallback(() => {
      say("the player says: not this song");
      worker.current?.postMessage({ kind: "again" } satisfies ToWorker);
    }, [say]),
    note: say,
    recording,
    send: useCallback(async () => {
      kept.save();
      await (files.current?.send() ?? navigator.clipboard.writeText(kept.text));
    }, [kept]),
  };
}

/** What the page is told of a fold, for the log. */
function foldOf(): string {
  return [
    "(device-posture: folded)",
    "(horizontal-viewport-segments: 2)",
    "(vertical-viewport-segments: 2)",
  ]
    .filter((query) => matchMedia(query).matches)
    .join(" ");
}

function lineOf({ heard, song, names, slowest }: FromWorker): string {
  if (heard === null) {
    return "";
  }
  const { seconds, drums, music, preview, due, playing, left } = heard;
  const guess = (one: typeof drums, name = "") =>
    one === null
      ? "-"
      : `${name}@${one.start.toFixed(1)} ${one.score.toFixed(1)}/${one.next.toFixed(1)}`;
  const now =
    playing === null
      ? `none ${left ?? ""}`
      : `${song?.title}@${playing.start.toFixed(2)} ${playing.settled} agrees ${playing.agreement.toFixed(1)} ${playing.course}${playing.courseSure ? "" : "?"} ${playing.courses
          .map((course) => `${course.level}:${course.score.toFixed(1)}`)
          .join(" ")}`;
  return `${seconds}s | ${now} | drums ${guess(drums, names[0])} | music ${guess(music, names[1])} | select ${
    preview === null ? "-" : names[2]
  } | ${slowest.toFixed(0)}ms${due === null ? "" : ` | due ${due.toFixed(1)} ${names[3] ?? ""}`}`;
}
