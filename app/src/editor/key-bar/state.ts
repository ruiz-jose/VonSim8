import type { ViewUpdate } from "@codemirror/view";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

export type EditorCursor = {
  /** El cursor está en el editor y se puede escribir. */
  editing: boolean;
  source: string;
  /** Texto de la línea hasta el cursor. */
  before: string;
};

export const editorCursorAtom = atom<EditorCursor>({ editing: false, source: "", before: "" });

/** Mantiene editorCursorAtom al día (updateListener del editor). */
export function trackCursor(update: ViewUpdate) {
  const { state, view } = update;
  const head = state.selection.main.head;
  const line = state.doc.lineAt(head);
  const next: EditorCursor = {
    editing: view.hasFocus && !state.readOnly,
    source: state.doc.toString(),
    before: line.text.slice(0, head - line.from),
  };
  const current = store.get(editorCursorAtom);
  if (
    current.editing !== next.editing ||
    current.source !== next.source ||
    current.before !== next.before
  ) {
    store.set(editorCursorAtom, next);
  }
}
