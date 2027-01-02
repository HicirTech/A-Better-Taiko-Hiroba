import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

import { base64Of } from "../shared/png-answer";

export const SESSION_FOLDER = "A Better Taiko Hiroba/listen";
const SOUND = "audio/webm;codecs=opus";
/** Not `webm`, which a gallery lists, and clears away, as a film with no picture. */
const SOUND_ENDING = "weba";
const SOUND_BITS_PER_SECOND = 96_000;
/** What an app that dies can lose at most. */
const KEEP_EVERY_MS = 5_000;
// What Capacitor's Share plugin rejects with when the sheet closes without a choice.
const SHEET_CLOSED = "Share canceled";

export interface SessionFiles {
  /** Records `stream` until `close`. */
  record(stream: MediaStream): void;
  log(line: string): void;
  close(): void;
  /** Hands the log and the sound out by the system's share sheet. */
  send(): Promise<void>;
}

/** Whether this build keeps what it hears: the debug build alone does, for its makers to look into. */
export async function keepsSessions(): Promise<boolean> {
  return Capacitor.isNativePlatform() && (await App.getInfo()).id.endsWith(".debug");
}

const two = (value: number) => String(value).padStart(2, "0");

/** One visit's sound and log, written as they come into the phone's Documents. */
export function sessionFiles(failed: (reason: string) => void): SessionFiles {
  const at = new Date();
  const day = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}`;
  const name = `${day}_${two(at.getHours())}${two(at.getMinutes())}${two(at.getSeconds())}`;
  const place = (ending: string) => ({
    path: `${SESSION_FOLDER}/${name}.${ending}`,
    directory: Directory.Documents,
  });
  let lines: string[] = [];
  let recorder: MediaRecorder | null = null;
  // One write after another, as each adds to the end of its file.
  let writes: Promise<unknown> = Filesystem.writeFile({
    ...place("txt"),
    data: `${at.toISOString()}\n`,
    encoding: Encoding.UTF8,
    recursive: true,
  }).catch((error: unknown) => failed(String(error)));
  const hide = () =>
    Filesystem.writeFile({
      path: `${SESSION_FOLDER}/.nomedia`,
      data: "",
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
    });
  writes = writes.then(hide).catch(() => lines.push("no .nomedia"));
  const write = (job: () => Promise<unknown>) => {
    writes = writes.then(job).catch((error: unknown) => failed(String(error)));
  };
  const writeLines = () => {
    const data = lines.map((line) => `${line}\n`).join("");
    lines = [];
    if (data !== "") {
      write(() => Filesystem.appendFile({ ...place("txt"), data, encoding: Encoding.UTF8 }));
    }
  };
  const every = setInterval(writeLines, KEEP_EVERY_MS);
  return {
    record(stream) {
      recorder = new MediaRecorder(stream, {
        mimeType: SOUND,
        audioBitsPerSecond: SOUND_BITS_PER_SECOND,
      });
      recorder.onerror = (event) => failed(String(event));
      recorder.ondataavailable = ({ data }) => {
        if (data.size > 0) {
          write(async () =>
            Filesystem.appendFile({
              ...place(SOUND_ENDING),
              data: base64Of(new Uint8Array(await data.arrayBuffer())),
            }),
          );
        }
      };
      recorder.start(KEEP_EVERY_MS);
    },
    log: (line) => lines.push(line),
    close() {
      clearInterval(every);
      if (recorder !== null && recorder.state !== "inactive") {
        recorder.stop();
      }
      writeLines();
    },
    async send() {
      recorder?.requestData();
      writeLines();
      // The data asked for comes as an event of its own.
      await new Promise((done) => setTimeout(done, 300));
      await writes;
      const uris = [];
      for (const ending of ["txt", SOUND_ENDING]) {
        const found = await Filesystem.stat(place(ending)).catch(() => null);
        if (found !== null) {
          uris.push(found.uri);
        }
      }
      await Share.share({ files: uris }).catch((error: unknown) => {
        if (!(error instanceof Error && error.message === SHEET_CLOSED)) {
          throw error;
        }
      });
    },
  };
}
