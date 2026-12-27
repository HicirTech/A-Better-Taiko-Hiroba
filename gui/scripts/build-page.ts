/** Builds the app that runs inside Hiroba's own page, and the loader that starts it there. */
import { join } from "node:path";
import { build, mergeConfig } from "vite";

import config from "../vite.config";

const root = join(import.meta.dir, "..");
const outDir = join(root, "out", "page");

await build(
  mergeConfig(config, {
    root,
    configFile: false,
    build: {
      outDir,
      modulePreload: false,
      // One script: Hiroba's policy asks the browser to report each one that is not its own.
      rolldownOptions: { output: { codeSplitting: false } },
    },
  }),
);

const loader = await Bun.build({
  entrypoints: [join(root, "src", "platform", "page-start.ts")],
  outdir: outDir,
  naming: "start.js",
  target: "browser",
  minify: true,
});
if (!loader.success) {
  for (const message of loader.logs) {
    console.error(message);
  }
  process.exit(1);
}
console.log(`${loader.outputs[0]?.path}  ${loader.outputs[0]?.size} B`);
