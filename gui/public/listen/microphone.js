class Microphone extends AudioWorkletProcessor {
  kept = new Float32Array(2048);
  filled = 0;
  process([input]) {
    const samples = input?.[0];
    if (samples !== undefined) {
      this.kept.set(samples, this.filled);
      this.filled += samples.length;
      if (this.filled >= this.kept.length) {
        this.port.postMessage(this.kept);
        this.filled = 0;
      }
    }
    return true;
  }
}
registerProcessor("microphone", Microphone);
