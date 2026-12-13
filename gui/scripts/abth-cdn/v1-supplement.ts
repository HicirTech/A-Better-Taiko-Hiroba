/** ABTH CDN's V1 supplement: the charts FumenDB has and OurTaiko's V1 feed lacks. */
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { RATING_DATA_URL } from "../../src/shared/rating-data/rating-links";
import {
  FUMEN_DB_PAUSE_MS,
  FumenDbError,
  readKept,
  sameSongs,
  USER_AGENT,
  updateSupplement,
} from "./fumen-db";

const { values } = parseArgs({ options: { kept: { type: "string" }, out: { type: "string" } } });
const { kept: keptPath, out } = values;
if (keptPath === undefined || out === undefined) {
  throw new Error("usage: v1-supplement.ts --kept <file> --out <file>");
}

async function get(url: string): Promise<string> {
  const answer = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(60_000),
  });
  if (answer.status !== 200) {
    throw new FumenDbError(`${url} answered ${answer.status}`);
  }
  return answer.text();
}

function keptFile() {
  if (!existsSync(keptPath ?? "")) {
    return null;
  }
  try {
    return readKept(JSON.parse(readFileSync(keptPath ?? "", "utf8")));
  } catch {
    return null;
  }
}

try {
  const kept = keptFile();
  const feed: unknown = JSON.parse(await get(RATING_DATA_URL.ourtaikoV1));
  const { file, summary } = await updateSupplement({
    kept,
    feed,
    now: new Date(),
    get,
    pause: () => Bun.sleep(FUMEN_DB_PAUSE_MS),
  });
  writeFileSync(out, `${JSON.stringify(file, null, 2)}\n`);
  console.log(summary);
  if (process.env.GITHUB_OUTPUT !== undefined) {
    appendFileSync(process.env.GITHUB_OUTPUT, `changed=${!sameSongs(kept, file)}\n`);
  }
} catch (failure) {
  console.error(failure instanceof Error ? failure.message : String(failure));
  process.exit(1);
}
