import { describe, expect, mock, test } from "bun:test";
import { err, ok, type Result } from "@abth/core";
import { act, renderHook } from "@testing-library/react/pure";
import { UNREAD } from "../src/my-page/costume-editor-state";
import { KEPT_COSTUME_EDITOR } from "../src/my-page/kept-costume-editor";
import { useCostumeEditor } from "../src/my-page/use-costume-editor";
import { createPictureLane } from "../src/pictures/picture-lane";
import { IN_THE_WINDOW, usePicture } from "../src/pictures/use-picture";
import type { CostumeEditorView, ReadFailure, WriteOutcomeView } from "../src/shared/session-port";
import { entryOf, SET, withFace } from "../test/history-fixtures";
import { inADocument } from "./document";
import { answeredByHand, counted, portAnswering, SAVE, writeLane } from "./write-fakes";

inADocument();

const EDITOR: CostumeEditorView = {
  state: SET,
  palette: [{ id: 3, hex: "#336699" }],
  slots: [[1], [2], [3], [4], [5]],
};
const WORN_BEFORE = entryOf(7);
const PICKED = entryOf(9);
const APPLIED: WriteOutcomeView = {
  kind: "applied",
  before: SET,
  after: withFace(9),
  save: SAVE,
  cross: "unchanged",
};
const SESSION_GONE: WriteOutcomeView = { kind: "sessionGone", writeMayHaveHappened: false };

/** The Costume page, not shown, on a port whose writes wait for the test's answers. */
function costumePage() {
  const changeCostume = answeredByHand<WriteOutcomeView>();
  const openCostumeEditor = counted(ok(EDITOR));
  const costumeHistory = counted([WORN_BEFORE]);
  const port = portAnswering({
    changeCostume: changeCostume.call,
    openCostumeEditor: openCostumeEditor.call,
    costumeHistory: costumeHistory.call,
  });
  const { lane, held, renewed } = writeLane();
  const onSessionGone = mock(() => undefined);
  const { result } = renderHook(() =>
    useCostumeEditor({ port, lane, shown: false, onSessionGone }),
  );
  const readThenSave = async () => {
    await act(() => result.current.read());
    act(() => result.current.pickHistory(PICKED));
    act(() => {
      void result.current.save();
    });
  };
  return {
    result,
    changeCostume,
    openCostumeEditor,
    costumeHistory,
    held,
    renewed,
    onSessionGone,
    readThenSave,
  };
}

describe("the costume editor kept for the next launch", () => {
  test("keeps each read and each write's read-back, and forgets them as the session ends", async () => {
    KEPT_COSTUME_EDITOR.forget();
    const page = costumePage();

    await page.readThenSave();
    expect(KEPT_COSTUME_EDITOR.load()).toEqual(EDITOR);
    await act(async () => page.changeCostume.answer(APPLIED));
    expect(KEPT_COSTUME_EDITOR.load()).toEqual({ ...EDITOR, state: withFace(9) });

    act(() => page.result.current.forget());
    expect(KEPT_COSTUME_EDITOR.load()).toBeNull();
  });

  test("shows the editor an earlier launch kept until the first read answers", async () => {
    const kept = { ...EDITOR, state: withFace(9) };
    KEPT_COSTUME_EDITOR.keep(kept);
    const open = answeredByHand<Result<CostumeEditorView, ReadFailure>>();
    const port = portAnswering({ openCostumeEditor: open.call, costumeHistory: async () => [] });
    const { lane } = writeLane();
    const { result } = renderHook(() =>
      useCostumeEditor({ port, lane, shown: false, onSessionGone: () => undefined }),
    );

    act(() => {
      void result.current.read();
    });
    expect(result.current.kept).toBe(true);
    expect(result.current.step).toEqual({
      name: "loading",
      held: { editor: kept, draft: kept.state, kept: true },
    });

    await act(async () => open.answer(ok(EDITOR)));
    expect(result.current.kept).toBe(false);
    expect(result.current.step).toMatchObject({ name: "editing", editor: EDITOR });
  });

  test("draws the worn item's thumbnail once the first read has offered it, not refused before", async () => {
    KEPT_COSTUME_EDITOR.keep(EDITOR);
    const open = answeredByHand<Result<CostumeEditorView, ReadFailure>>();
    const port = portAnswering({ openCostumeEditor: open.call, costumeHistory: async () => [] });
    // Hiroba's thumbnails are refused until a read of the editor has offered them.
    let offered = false;
    const lane = {
      ...createPictureLane({
        load: async () =>
          offered
            ? ok({ src: "item.png", width: 1, height: 1 })
            : err({ code: "costumeItem=notOffered" }),
        atOnce: 1,
        dwellMs: 0,
      }),
      offTheWindow: true,
    };
    const worn = { kind: "costumeItem", slot: 1, id: 1 } as const;
    const target = { current: document.body };
    const { result } = renderHook(() => ({
      editor: useCostumeEditor({ port, lane, shown: false, onSessionGone: () => undefined }),
      picture: usePicture(lane, worn, target, { ...IN_THE_WINDOW, order: 0 }),
    }));

    act(() => {
      void result.current.editor.read();
    });
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(result.current.picture).toEqual({ failure: "costumeItem=notOffered" });

    offered = true;
    await act(async () => open.answer(ok(EDITOR)));
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(result.current.picture).toEqual({ view: { src: "item.png", width: 1, height: 1 } });
  });
});

describe("the costume's write when the session ends on its way", () => {
  test.each([
    ["applied", APPLIED],
    ["sessionGone", SESSION_GONE],
  ])("drops the ended session's %s answer, then reads and writes again", async (_kind, late) => {
    const page = costumePage();
    await page.readThenSave();
    act(() => page.result.current.forget());

    await act(async () => page.changeCostume.answer(late));

    expect(page.onSessionGone).not.toHaveBeenCalled();
    expect(page.renewed).toEqual([]);
    expect(page.costumeHistory.made()).toBe(1);
    expect(page.result.current.history).toEqual([]);
    expect(page.result.current.step).toEqual(UNREAD);
    expect(page.held()).toBe(0);

    await page.readThenSave();
    expect(page.openCostumeEditor.made()).toBe(2);
    expect(page.changeCostume.made()).toBe(2);
  });

  test("forgets the page and says why when its write finds the session gone", async () => {
    const page = costumePage();
    await page.readThenSave();

    await act(async () => page.changeCostume.answer(SESSION_GONE));

    expect(page.onSessionGone).toHaveBeenCalledWith("write.sessionGone");
    expect(page.renewed).toEqual([]);
    expect(page.result.current.history).toEqual([]);
    expect(page.result.current.step).toEqual(UNREAD);
    expect(page.held()).toBe(0);
  });
});

describe("the costume's writes", () => {
  test("send one write when two are asked for at once", async () => {
    const page = costumePage();
    await act(() => page.result.current.read());
    act(() => page.result.current.pickHistory(PICKED));
    act(() => {
      void page.result.current.save();
      void page.result.current.save();
    });

    expect(page.changeCostume.made()).toBe(1);

    await act(async () => page.changeCostume.answer(APPLIED));
    expect(page.held()).toBe(0);
  });
});
