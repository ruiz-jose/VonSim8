import "./styles.css";

import { history, indentLess, indentMore } from "@codemirror/commands";
import { EditorSelection, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  placeholder,
} from "@codemirror/view";
import { vscodeKeymap } from "@replit/codemirror-vscode-keymap";
import clsx from "clsx";
import { useCallback, useEffect, useState } from "react";

import { usePhone } from "@/hooks/usePhone";
import { TryCard } from "@/learning/path/TryCard";
import { useEditorFontSize } from "@/lib/settings";
import { MissionCard } from "@/missions/MissionCard";

import { ActionBar } from "./ActionBar";
import { explainLines } from "./explain";
import { getSavedProgram, syncStatePlugin } from "./files";
import { KeyBar } from "./key-bar/KeyBar";
import { trackCursor } from "./key-bar/state";
import { lineHighlightField, readOnly } from "./methods";
import { programStyle } from "./program-style";
import { StatusBar } from "./StatusBar";
import { VonSim } from "./vonsim";

/**
 * CodeMirror editor
 *
 * I've chosen to use CodeMirror because it's a very powerful editor that
 * supports mobile devices.
 *
 * I save the editor instance in the window object so I can access it from
 * anywhere in the app. I don't save it in a React state because it's a
 * very heavy object and I don't want to re-render the app every time the
 * editor changes.
 */

export function Editor({ className }: { className?: string }) {
  const [element, setElement] = useState<HTMLElement>();
  const isMobile = usePhone() !== null;
  const chosenFontSize = useEditorFontSize();
  // Con menos de 16 px, el iPhone agranda la página al tocar el editor
  const fontSize = isMobile ? Math.max(chosenFontSize, 16) : chosenFontSize;

  const lineHeight = isMobile ? 1.4 : 1.6;

  const ref = useCallback((node: HTMLElement | null) => {
    if (!node) return;

    setElement(node);
  }, []);

  useEffect(() => {
    if (!element) return;

    // Accesibilidad de teclado: Tab inserta espacios, pero si se presiona
    // Escape justo antes, Tab mueve el foco fuera del editor (evita la
    // "trampa de teclado", WCAG 2.1.2).
    let escapePressed = false;

    window.codemirror = new EditorView({
      state: EditorState.create({
        doc: getSavedProgram() || "",
        extensions: [
          EditorState.tabSize.of(2),
          readOnly.of(EditorState.readOnly.of(false)),

          syncStatePlugin,

          lineNumbers(),
          lineHighlightField,
          highlightActiveLineGutter(),
          highlightSpecialChars(),
          history(),
          drawSelection(),
          EditorView.contentAttributes.of({ "aria-label": "Editor de código assembly" }),
          EditorView.domEventHandlers({
            // Prevent dropping files into the editor, handled by the file handler
            drop: ev => ev.preventDefault(),
            keydown: ev => {
              if (ev.key !== "Escape" && ev.key !== "Tab") escapePressed = false;
              return false;
            },
          }),
          EditorState.allowMultipleSelections.of(true),
          highlightActiveLine(),
          EditorView.updateListener.of(trackCursor),
          // Los renglones largos siguen abajo, para no tener que correr de costado
          EditorView.lineWrapping,
          programStyle,
          placeholder("Escribí tu programa acá o abrí uno desde «Ejemplos»."),
          keymap.of([
            {
              key: "Escape",
              run: view => {
                escapePressed = true;
                view.dispatch({
                  selection: EditorSelection.create([view.state.selection.main], 0),
                });
                return true;
              },
            },
            {
              key: "Tab",
              run: view => {
                if (escapePressed) {
                  escapePressed = false;
                  return false; // Dejar que el navegador mueva el foco
                }
                if (view.state.selection.ranges.some(r => !r.empty)) return indentMore(view);
                view.dispatch(
                  view.state.update(view.state.replaceSelection(" ".repeat(view.state.tabSize)), {
                    scrollIntoView: true,
                    userEvent: "input",
                  }),
                );
                return true;
              },
              shift: view => {
                if (escapePressed) {
                  escapePressed = false;
                  return false; // Dejar que el navegador mueva el foco hacia atrás
                }
                return indentLess(view);
              },
            },
            // El Tab de vscodeKeymap siempre previene el comportamiento por
            // defecto; se reemplaza por el de arriba para poder salir del editor.
            ...vscodeKeymap.filter(binding => !(binding.key === "Tab" && binding.shift)),
          ]),
          VonSim(),
          explainLines(),
        ],
      }),
      parent: element,
    });

    return () => window.codemirror?.destroy();
  }, [element]);

  // Los renglones largos se alinean según el ancho disponible (ver styles.css)
  useEffect(() => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      element.style.setProperty("--editor-width", `${Math.round(entry.contentRect.width)}px`);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element]);

  // Al abrirse el teclado del celular el editor se achica: que el cursor siga a la vista
  useEffect(() => {
    if (!element || !isMobile) return;
    const observer = new ResizeObserver(() => {
      const view = window.codemirror as unknown as EditorView | undefined;
      if (!view?.hasFocus) return;
      const { head } = view.state.selection.main;
      view.dispatch({ effects: EditorView.scrollIntoView(head, { yMargin: 30 }) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, isMobile]);

  return (
    <div className={clsx("flex flex-col overflow-hidden rounded-lg bg-stone-900", className)}>
      {!isMobile && <ActionBar />}
      {/* Acostado y con el teclado abierto casi no queda alto: es para el programa */}
      <div className="contents group-data-[landscape=true]/app:group-data-[typing=true]/app:hidden">
        <MissionCard />
        <TryCard />
      </div>
      <div
        ref={ref}
        className="min-h-0 grow overflow-auto font-mono"
        style={
          {
            fontSize: `${fontSize}px`,
            lineHeight,
            "--line-height": lineHeight,
          } as React.CSSProperties
        }
      />
      {isMobile && <KeyBar />}
      {/* Con el teclado del celular abierto, el lugar es para el programa */}
      <div className="shrink-0 group-data-[typing=true]/app:hidden">
        {isMobile ? <ActionBar compact /> : <StatusBar />}
      </div>
    </div>
  );
}
