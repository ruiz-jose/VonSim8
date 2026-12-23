import {
  cursorCharLeft,
  cursorCharRight,
  insertNewlineAndIndent,
  undo,
} from "@codemirror/commands";
import type { EditorView } from "@codemirror/view";
import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import { useSyntax } from "@/lib/settings";

import { explainAtCursor } from "../explain";
import { CATALOG } from "../explain/catalog";
import { type NameKind, nameKinds } from "../program-style";
import { applyKey, type Key, keysFor, positionAt } from "./keys";
import { editorCursorAtom } from "./state";

/** Los mismos colores que en el programa (ver vonsim.ts y program-style.ts). */
function keyColor(key: Key, names: Map<string, NameKind>): string {
  const word = key.label.toUpperCase();
  switch (key.kind) {
    case "instruction": {
      const kind = CATALOG[word]?.kind;
      if (kind === "stack") return "text-yellow-300";
      if (kind === "io") return "text-fuchsia-300";
      return kind === "code" ? "text-blue-300" : "text-emerald-300";
    }
    case "register":
      return "text-orange-300";
    case "name": {
      const kind = names.get(word.replace(/[[\]]/g, ""));
      if (kind === "variable") return "text-emerald-300";
      return kind === "label" ? "text-violet-300" : "text-cyan-200";
    }
    case "symbol":
      return "text-stone-100";
  }
}

function edit(run: (view: EditorView) => void) {
  const view = window.codemirror as unknown as EditorView | undefined;
  if (!view || view.state.readOnly) return;
  run(view);
  view.focus();
}

const typeKey = (insert: string) =>
  edit(view => {
    const { from, to } = view.state.selection.main;
    const line = view.state.doc.lineAt(from);
    // Con texto seleccionado, la tecla lo reemplaza
    const change =
      from === to
        ? applyKey(line.text, from - line.from, insert)
        : {
            from: from - line.from,
            to: to - line.from,
            insert,
            cursor: from - line.from + insert.length,
          };
    view.dispatch({
      changes: { from: line.from + change.from, to: line.from + change.to, insert: change.insert },
      selection: { anchor: line.from + change.cursor },
      scrollIntoView: true,
      userEvent: "input.type",
    });
  });

/** Corchetes con el cursor (o lo seleccionado) adentro. */
const typeBrackets = () =>
  edit(view => {
    const { from, to } = view.state.selection.main;
    const selected = view.state.sliceDoc(from, to);
    view.dispatch({
      changes: { from, to, insert: `[${selected}]` },
      selection: { anchor: from + 1 + selected.length },
      scrollIntoView: true,
      userEvent: "input.type",
    });
  });

/**
 * Fila de teclas para escribir en el celular, arriba del teclado: la primera
 * sugiere lo que puede ir donde está el cursor (instrucciones, registros, las
 * variables del programa); la segunda tiene los símbolos que en el teclado del
 * teléfono están escondidos.
 */
export function KeyBar() {
  const { editing, source, before } = useAtomValue(editorCursorAtom);
  const syntax = useSyntax();
  const rowRef = useRef<HTMLDivElement>(null);
  const position = positionAt(before);
  const place = JSON.stringify(position);

  // Al cambiar lo que se sugiere, empezar desde la primera tecla
  useEffect(() => {
    if (rowRef.current) rowRef.current.scrollLeft = 0;
  }, [place]);

  if (!editing) return null;
  const keys = keysFor(position, source, syntax);
  const names = nameKinds(source);

  return (
    <div
      role="toolbar"
      aria-label="Teclas para escribir el programa"
      data-testid="key-bar"
      // Sin esto, tocar una tecla le saca el foco al editor y se cierra el teclado
      onMouseDown={event => event.preventDefault()}
      className="shrink-0 select-none border-t border-stone-600 bg-stone-900 py-1.5 group-data-[landscape=true]/app:flex"
    >
      <div
        ref={rowRef}
        data-testid="key-suggestions"
        className="flex h-11 gap-1.5 overflow-x-auto px-1.5 [scrollbar-width:none] group-data-[landscape=true]/app:min-w-0 group-data-[landscape=true]/app:flex-1"
      >
        {keys.map(key => (
          <button
            key={key.label}
            type="button"
            onClick={() => typeKey(key.insert)}
            className={clsx(
              "h-11 min-w-12 shrink-0 rounded-lg border border-stone-600 bg-stone-800 px-3 font-mono text-base font-bold active:bg-stone-600",
              keyColor(key, names),
            )}
          >
            {key.label}
          </button>
        ))}
        {keys.length === 0 && (
          <button
            type="button"
            onClick={() => edit(insertNewlineAndIndent)}
            className="h-11 rounded-lg border border-stone-600 bg-stone-800 px-3 text-sm font-semibold text-stone-100 active:bg-stone-600"
          >
            ↵ Línea nueva
          </button>
        )}
      </div>
      <div className="mt-1.5 grid grid-cols-8 gap-1.5 px-1.5 group-data-[landscape=true]/app:mt-0 group-data-[landscape=true]/app:w-[55%] group-data-[landscape=true]/app:shrink-0">
        <SymbolKey label="Deshacer" onPress={() => edit(undo)}>
          <span className="icon-[lucide--undo-2] size-5" />
        </SymbolKey>
        <SymbolKey label="Mover el cursor a la izquierda" onPress={() => edit(cursorCharLeft)}>
          <span className="icon-[lucide--arrow-left] size-5" />
        </SymbolKey>
        <SymbolKey label="Mover el cursor a la derecha" onPress={() => edit(cursorCharRight)}>
          <span className="icon-[lucide--arrow-right] size-5" />
        </SymbolKey>
        <SymbolKey label="Coma" onPress={() => typeKey(", ")}>
          ,
        </SymbolKey>
        <SymbolKey label="Corchetes" onPress={typeBrackets}>
          [ ]
        </SymbolKey>
        <SymbolKey label="Dos puntos" onPress={() => typeKey(":")}>
          :
        </SymbolKey>
        <SymbolKey
          label="Explicame esta línea"
          onPress={() => {
            const view = window.codemirror as unknown as EditorView | undefined;
            if (view) explainAtCursor(view);
          }}
        >
          <span className="icon-[lucide--circle-help] size-5" />
        </SymbolKey>
        <button
          type="button"
          onClick={() => (document.activeElement as HTMLElement | null)?.blur()}
          className="h-11 min-w-0 rounded-lg text-sm font-bold text-mantis-300 active:bg-stone-700"
        >
          Listo
        </button>
      </div>
    </div>
  );
}

function SymbolKey({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      className="flex h-11 min-w-0 items-center justify-center rounded-lg bg-stone-700 font-mono text-lg font-bold text-stone-100 active:bg-stone-600"
    >
      {children}
    </button>
  );
}
