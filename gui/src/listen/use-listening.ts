import { useCallback, useEffect, useRef, useState } from "react";

import { ListenLog } from "./listen-log";
import type { FromWorker, ToWorker } from "./listen-worker";
import { keepsSessions, type SessionFiles, sessionFiles } from "./session-files";
import { stayAwake } from "./stay-awake";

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
  // The page's time at which hearing began: chunks come late, never early, so the least holds.
  const began = useRef(Number.POSITIVE_INFINITY);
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
      say(lineOf(data));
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
      const context = new AudioContext();
      stop = () => {
        files.current?.close();
        for (const track of stream.getTracks()) {
          track.stop();
        }
        void context.close();
      };
      if (over) {
        stop();
        return;
      }
      await context.audioWorklet.addModule(`${FOLDER}microphone.js`);
      await context.resume();
      tell({ kind: "start", folder: FOLDER, rate: context.sampleRate });
      const settings = stream.getAudioTracks()[0]?.getSettings();
      say(
        `${new Date().toISOString()} ${navigator.userAgent} rate ${context.sampleRate} ${JSON.stringify(settings)}`,
      );
      if (files.current !== null) {
        files.current.record(stream);
        setRecording("on");
      }
      const node = new AudioWorkletNode(context, "microphone", { numberOfOutputs: 1 });
      let samplesHeard = 0;
      node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
        if (samplesHeard === 0) {
          say(`first sound ${new Date().toISOString()}`);
        }
        samplesHeard += data.length;
        began.current = Math.min(
          began.current,
          performance.now() / 1000 - samplesHeard / context.sampleRate,
        );
        loud.current = Math.max(
          loud.current * 0.9,
          data.reduce((top, sample) => Math.max(top, Math.abs(sample)), 0),
        );
        tell({ kind: "sound", samples: data });
      };
      context.createMediaStreamSource(stream).connect(node);
      // Silent, but a node that leads nowhere is not run.
      node.connect(context.destination);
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
  const { seconds, drums, music, preview, playing, left } = heard;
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
  } | ${slowest.toFixed(0)}ms`;
}
