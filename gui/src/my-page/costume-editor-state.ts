import { draftCostumeChange, type Result, sameCostume } from "@abth/core";
import { type ColourPart, type SlotPart, slotOf } from "../shared/costume-parts";
import type {
  CostumeEditorView,
  CostumeSet,
  ReadFailure,
  WriteOutcomeView,
} from "../shared/session-port";
import { endsTheEdit, type Noticed, noticeOf, refreshed } from "../shared/writes/write-ending";

export interface HeldEditor {
  readonly editor: CostumeEditorView;
  readonly draft: CostumeSet;
  /** Read in an earlier launch and kept on the device: shown until a read comes, never edited. */
  readonly kept: boolean;
}

export type EditorStep =
  | { readonly name: "unread" }
  | { readonly name: "loading"; readonly held: HeldEditor | null }
  | {
      readonly name: "loadFailed";
      readonly failure: ReadFailure;
      readonly held: HeldEditor | null;
    }
  | {
      readonly name: "editing";
      readonly editor: CostumeEditorView;
      readonly draft: CostumeSet;
      /** How the last write ended, until it is said or the next pick, reset, save or read. */
      readonly notice: Noticed<CostumeSet> | null;
    }
  | { readonly name: "saving"; readonly editor: CostumeEditorView; readonly draft: CostumeSet };

type EditingStep = Extract<EditorStep, { readonly name: "editing" }>;
export type ShownStep = Extract<EditorStep, { readonly name: "editing" | "saving" }>;

export type EditorAction =
  | { readonly type: "forget" }
  /** `kept`: the editor as an earlier launch read it, shown while a first read runs. */
  | { readonly type: "readStarted"; readonly kept: CostumeEditorView | null }
  | { readonly type: "readEnded"; readonly result: Result<CostumeEditorView, ReadFailure> }
  | { readonly type: "pickedColour"; readonly part: ColourPart; readonly id: number }
  | { readonly type: "pickedItem"; readonly part: SlotPart; readonly id: number }
  | { readonly type: "pickedHistory"; readonly set: CostumeSet }
  | { readonly type: "reset" }
  | { readonly type: "editsDropped" }
  | { readonly type: "saveStarted" }
  | { readonly type: "writeEnded"; readonly outcome: WriteOutcomeView }
  | { readonly type: "noticeClosed" };

export const UNREAD: EditorStep = { name: "unread" };

/** An action the step cannot take returns the very same step, so the page does not draw again. */
export function reduceEditor(step: EditorStep, action: EditorAction): EditorStep {
  switch (action.type) {
    case "forget":
      return UNREAD;
    case "readStarted":
      return readStarted(step, action.kept);
    case "readEnded":
      return step.name === "loading" ? readEnded(step.held, action.result) : step;
    case "pickedColour":
      return step.name === "editing"
        ? withDraft(step, { ...step.draft, [action.part]: action.id })
        : step;
    case "pickedItem":
      return step.name === "editing"
        ? withDraft(step, draftCostumeChange(step.draft, slotOf(action.part), action.id))
        : step;
    case "pickedHistory":
      return step.name === "editing" ? withDraft(step, action.set) : step;
    case "reset":
    case "editsDropped":
      return step.name === "editing" ? withDraft(step, step.editor.state) : step;
    case "saveStarted":
      return step.name === "editing" && !sameCostume(step.editor.state, step.draft)
        ? { name: "saving", editor: step.editor, draft: step.draft }
        : step;
    case "writeEnded":
      return writeEnded(step, action.outcome);
    case "noticeClosed":
      return step.name === "editing" && step.notice !== null ? { ...step, notice: null } : step;
  }
}

function withDraft(step: EditingStep, draft: CostumeSet): EditingStep {
  return sameCostume(step.draft, draft) && step.notice === null
    ? step
    : { ...step, draft, notice: null };
}

function readStarted(step: EditorStep, kept: CostumeEditorView | null): EditorStep {
  switch (step.name) {
    case "unread":
      return {
        name: "loading",
        held: kept === null ? null : { editor: kept, draft: kept.state, kept: true },
      };
    case "editing":
      return { name: "loading", held: { editor: step.editor, draft: step.draft, kept: false } };
    case "loadFailed":
      return { name: "loading", held: step.held };
    default:
      return step;
  }
}

function readEnded(
  held: HeldEditor | null,
  result: Result<CostumeEditorView, ReadFailure>,
): EditorStep {
  if (!result.ok) {
    // A read again that failed gives the editor back as it held it: its read says the failure.
    // One kept from an earlier launch is only shown, the failure over it.
    return held === null || held.kept
      ? { name: "loadFailed", failure: result.error, held }
      : { name: "editing", editor: held.editor, draft: held.draft, notice: null };
  }

  const editor = result.value;
  const keepsDraft = held !== null && sameCostume(held.editor.state, editor.state);
  return { name: "editing", editor, draft: keepsDraft ? held.draft : editor.state, notice: null };
}

function writeEnded(step: EditorStep, outcome: WriteOutcomeView): EditorStep {
  if (step.name !== "saving") {
    return step;
  }

  const editor = refreshed(step.editor, outcome);
  return {
    name: "editing",
    editor,
    draft: endsTheEdit(outcome) ? editor.state : step.draft,
    notice: noticeOf(outcome),
  };
}

export function previewSetOf(step: EditorStep): CostumeSet | null {
  switch (step.name) {
    case "editing":
    case "saving":
      return step.draft;
    case "loading":
    case "loadFailed":
      return step.held?.draft ?? null;
    case "unread":
      return null;
  }
}

/** Whether the editor is on screen: while editing, and while a save runs over it. */
export function showsEditor(step: EditorStep): step is ShownStep {
  return step.name === "editing" || step.name === "saving";
}

/** The editor to draw, and whether it is shut to picks while a save runs. */
export interface ShownEditor extends HeldEditor {
  readonly shut: boolean;
}

/** A read again keeps the editor it holds on screen until the read ends, as does a kept one. */
export function shownEditorOf(step: EditorStep): ShownEditor | null {
  switch (step.name) {
    case "editing":
      return { editor: step.editor, draft: step.draft, kept: false, shut: false };
    case "saving":
      return { editor: step.editor, draft: step.draft, kept: false, shut: true };
    case "loading":
    case "loadFailed":
      return step.held === null ? null : { ...step.held, shut: false };
    case "unread":
      return null;
  }
}

export function canReadEditorAgain(step: EditorStep): boolean {
  return step.name === "editing" || step.name === "loadFailed";
}

export function isWriting(step: EditorStep): boolean {
  return step.name === "saving";
}
