/** Read again where it reads my page, waited out: the foot's words alone come back too early. */

import { type Page, pageHelpers, waitFor } from "./harness";
import { myPageHits, READ_AGAIN_MY_PAGE_READS } from "./stand-in";

/** Waits until my page, read `before` times by then, was read again and that read has ended. */
export async function myPageReadAgain(page: Page, before: number) {
  await waitFor("my page read again", async () =>
    (await myPageHits()) >= before + READ_AGAIN_MY_PAGE_READS ? true : undefined,
  );
  await pageHelpers(page).settled();
}

export async function readMyPageAgain(page: Page) {
  const before = await myPageHits();
  await page.evaluate(`document.querySelector("#read-again").click()`);
  await myPageReadAgain(page, before);
}
