/** Turns audio files into 16-bit mono at 11025 Hz: electron decode-audio.cjs <jobs.json: [from, to][]> */
const { app, BrowserWindow } = require("electron");
app.whenReady().then(async () => {
  const window = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: true, contextIsolation: false, backgroundThrottling: false },
  });
  await window.loadURL("data:text/html,x");
  const failed = await window.webContents.executeJavaScript(`(async () => {
    const fs = require("fs"); const failed = [];
    for (const [from, to] of JSON.parse(fs.readFileSync(${JSON.stringify(process.argv[2])}, "utf8"))) {
      try {
        const bytes = fs.readFileSync(from);
        const sound = await new OfflineAudioContext(1, 1, 11025).decodeAudioData(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
        const out = new Int16Array(sound.length);
        const sides = Array.from({ length: sound.numberOfChannels }, (_, i) => sound.getChannelData(i));
        for (let i = 0; i < out.length; i++) { let sum = 0; for (const side of sides) sum += side[i]; out[i] = Math.max(-1, Math.min(1, sum / sides.length)) * 32767; }
        fs.writeFileSync(to, Buffer.from(out.buffer));
      } catch (error) { failed.push(from + ": " + error); }
    }
    return failed;
  })()`);
  for (const one of failed) console.log("FAILED", one);
  app.quit();
});
