import { afterEach, describe, expect, test } from "bun:test";
import { createTranslator } from "@abth/i18n";
import { act, cleanup, render, waitFor } from "@testing-library/react/pure";
import { createElement } from "react";

import { BackgroundReadNote } from "../src/read-again/background-read-note";
import { inADocument } from "./document";

inADocument();
afterEach(cleanup);

const EN = createTranslator("en");
const note = (reading: boolean) => createElement(BackgroundReadNote, { reading, i18n: EN });
const shown = () => document.querySelector("#background-read");
const words = () =>
  document.querySelector("#background-read .MuiSnackbarContent-message")?.textContent ?? null;

describe("the note of a read behind what the device kept", () => {
  test("says nothing until such a read starts, then says it at the window's foot", () => {
    const { rerender } = render(note(false));
    expect(shown()).toBeNull();

    rerender(note(true));

    expect(words()).toBe(EN.t("read.inTheBackground"));
  });

  test("goes as the read ends", async () => {
    const { rerender } = render(note(false));
    rerender(note(true));
    expect(shown()).not.toBeNull();

    rerender(note(false));

    // Not `expect(shown())`: a failed poll would print the whole element, which takes seconds.
    await waitFor(() => expect(shown()?.id ?? null).toBeNull(), { timeout: 3000 });
    // The last commit queues a task; it must run before the document goes.
    await act(async () => {});
  });
});
