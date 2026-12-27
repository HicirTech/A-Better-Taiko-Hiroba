/** What a bookmark or a userscript loads into a signed-in Hiroba page: the app takes its place. */
if (document.querySelector("#root") === null) {
  const base = new URL("./", import.meta.url);
  const built = await (await fetch(new URL("index.html", base), { cache: "no-cache" })).text();
  window.stop();
  document.open();
  // The build's addresses are relative to it, not to Hiroba's page.
  document.write(built.replace(/(src|href)="\.\//g, `$1="${base.href}`));
  document.close();
}

export {};
