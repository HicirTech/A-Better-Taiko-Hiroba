// Opens one page as a browser does, under the project's name, and writes what it shows to a file.
const { app, BrowserWindow, session } = require("electron");
const fs = require("node:fs");

const [profile, url, name, outFile] = process.argv.slice(-4);
const LIMIT_MS = 45_000;
const LOOK_EVERY_MS = 1000;
const CHECK_HOST = "challenges.cloudflare.com";

app.disableHardwareAcceleration();
app.setPath("userData", profile);

const { hostname: site } = new URL(url);
/** The site itself and its host's own check; no advertiser is told of a view no person had. */
const isLoaded = (address) => {
  const { protocol, hostname } = new URL(address);
  return (
    protocol === "data:" ||
    protocol === "blob:" ||
    hostname === site ||
    hostname.endsWith(`.${site}`) ||
    hostname === CHECK_HOST
  );
};

/** The page without its scripts, whose addresses name the check on ordinary pages too. */
const PAGE = `(() => {
  const page = document.documentElement.cloneNode(true);
  for (const script of page.querySelectorAll("script")) script.remove();
  return page.outerHTML;
})()`;

app.whenReady().then(async () => {
  const pages = session.defaultSession;
  pages.setUserAgent(`${pages.getUserAgent()} ${name}`);
  pages.setPermissionRequestHandler((_contents, _permission, answer) => answer(false));
  pages.webRequest.onBeforeRequest(({ url: address }, answer) =>
    answer({ cancel: !isLoaded(address) }),
  );
  const window = new BrowserWindow({
    width: 1280,
    height: 900,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  let status = 0;
  window.webContents.on("did-navigate", (_event, _url, code) => {
    status = code;
  });
  // A page that asks for a check answers 403 first, and loads again once the browser passes it.
  await window.loadURL(url).catch(() => {});
  const end = Date.now() + LIMIT_MS;
  while ((status !== 200 || window.webContents.isLoadingMainFrame()) && Date.now() < end) {
    await new Promise((resolve) => setTimeout(resolve, LOOK_EVERY_MS));
  }
  const text = await window.webContents.executeJavaScript(PAGE);
  fs.writeFileSync(outFile, JSON.stringify({ status, text }));
  app.quit();
});
