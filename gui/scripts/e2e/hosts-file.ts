/** Prints the stand-in's names as a hosts file's lines, which CI adds to its machine's. */

import { ORIGINS } from "./config";

for (const name of ORIGINS.hostNames) {
  console.log(`${ORIGINS.ip} ${name}`);
}
