import { forgetSetting, keepJson, keptJson, pageStorage } from "../kept-settings";

/** A page's last read from Hiroba, kept in the page's storage until the session ends. */
export interface KeptRead<T> {
  /** The read kept; null for none, or for one of another shape. */
  load(storage?: Storage): T | null;
  keep(read: T, storage?: Storage): void;
  /** Another player may sign in next, and the read is one player's. */
  forget(storage?: Storage): void;
}

/** The read kept under `key` in the `version` of its shape, every part checked by `readIn`. */
export function keptRead<T extends object>(
  key: string,
  version: number,
  readIn: (kept: Record<string, unknown>) => T | null,
): KeptRead<T> {
  return {
    load: (storage = pageStorage()) => keptJson(key, version, readIn, storage),
    keep: (read, storage = pageStorage()) => keepJson(key, version, read, storage),
    forget: (storage = pageStorage()) => forgetSetting(key, storage),
  };
}

/** An editor shows a read an earlier launch kept: held while its own read runs, never edited. */
export const showsKept = (step: {
  readonly name: string;
  readonly held?: { readonly kept: boolean } | null;
}): boolean => step.held?.kept === true;
