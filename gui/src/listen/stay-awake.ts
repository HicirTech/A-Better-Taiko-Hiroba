/** Keeps the screen on until the function returned is called; a page brought back asks again. */
export function stayAwake(say: (line: string) => void): () => void {
  let lock: WakeLockSentinel | null = null;
  let over = false;
  const ask = async () => {
    if (over || document.visibilityState !== "visible" || lock !== null) {
      return;
    }
    try {
      const taken = await navigator.wakeLock.request("screen");
      if (over) {
        await taken.release();
        return;
      }
      lock = taken;
      say("awake: held");
      taken.addEventListener("release", () => {
        lock = null;
        say("awake: released");
      });
    } catch (error) {
      say(`awake: refused ${String(error)}`);
    }
  };
  const seen = () => {
    say(`page ${document.visibilityState}`);
    void ask();
  };
  document.addEventListener("visibilitychange", seen);
  void ask();
  return () => {
    over = true;
    document.removeEventListener("visibilitychange", seen);
    void lock?.release();
  };
}
