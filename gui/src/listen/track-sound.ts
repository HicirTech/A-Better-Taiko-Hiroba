// Not in TypeScript's own library: Chromium alone has it.
interface TrackProcessor {
  readonly readable: ReadableStream<AudioData>;
}
type TrackProcessorMaker = new (from: {
  readonly track: MediaStreamTrack;
  readonly maxBufferSize: number;
}) => TrackProcessor;

/** Two seconds of the microphone's usual chunks, for while the page is busy. */
const MOST_WAITING = 200;
/** More than the chunks' times waver by. */
const GAP_SECONDS = 0.03;
/** A longer silence is an absence: the page was away, and nothing is made up for it. */
const MOST_FILLED_SECONDS = 5;
const TAKEN_AT_ONCE = 2048;

export interface TrackSound {
  readonly samples: Float32Array;
  readonly rate: number;
  /** How much silence stands in the samples for sound that never came. */
  readonly filledSeconds: number;
  /** How long the microphone was away before these samples, where that was too long to fill. */
  readonly awaySeconds: number;
}

const maker = (): TrackProcessorMaker | undefined =>
  (globalThis as { MediaStreamTrackProcessor?: TrackProcessorMaker }).MediaStreamTrackProcessor;

export const readsTracks = (): boolean => maker() !== undefined;

/** The microphone's own samples, with silence where its clock says some are missing. */
export function readTrack(
  track: MediaStreamTrack,
  take: (sound: TrackSound) => void,
  failed: (reason: string) => void,
): () => void {
  const Maker = maker() as TrackProcessorMaker;
  const reader = new Maker({ track, maxBufferSize: MOST_WAITING }).readable.getReader();
  let began: number | null = null;
  let given = 0;
  let waiting = new Float32Array(0);
  let filled = 0;
  let away = 0;
  const read = async () => {
    for (let next = await reader.read(); !next.done; next = await reader.read()) {
      const data = next.value;
      const { numberOfFrames, sampleRate: rate } = data;
      const at = data.timestamp / 1e6;
      began ??= at;
      // Against the whole of the time, as one chunk's own time wavers.
      const missing = at - began - given / rate;
      if (missing > MOST_FILLED_SECONDS) {
        began += missing;
        away += missing;
      }
      const gap = missing > GAP_SECONDS && missing <= MOST_FILLED_SECONDS ? missing : 0;
      const silent = waiting.length + Math.round(gap * rate);
      const samples = new Float32Array(silent + numberOfFrames);
      samples.set(waiting);
      data.copyTo(samples.subarray(silent), { planeIndex: 0, format: "f32-planar" });
      data.close();
      given += silent - waiting.length + numberOfFrames;
      filled += gap;
      if (samples.length < TAKEN_AT_ONCE) {
        waiting = samples;
        continue;
      }
      waiting = new Float32Array(0);
      take({ samples, rate, filledSeconds: filled, awaySeconds: away });
      filled = 0;
      away = 0;
    }
  };
  read().catch((error: unknown) => failed(String(error)));
  return () => void reader.cancel().catch(() => undefined);
}

/** The same through an audio graph, for an engine that gives no track's samples: it may lose some. */
export async function readByWorklet(
  stream: MediaStream,
  module: string,
  take: (sound: TrackSound) => void,
): Promise<() => void> {
  const context = new AudioContext({ latencyHint: "playback" });
  await context.audioWorklet.addModule(module);
  await context.resume();
  const node = new AudioWorkletNode(context, "microphone", { numberOfOutputs: 1 });
  node.port.onmessage = ({ data }: MessageEvent<Float32Array>) =>
    take({ samples: data, rate: context.sampleRate, filledSeconds: 0, awaySeconds: 0 });
  context.createMediaStreamSource(stream).connect(node);
  // Silent, but a node that leads nowhere is not run.
  node.connect(context.destination);
  return () => void context.close();
}
