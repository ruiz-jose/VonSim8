import { forEachDiagnostic } from "@codemirror/lint";
import { type EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { EditorView, hoverTooltip, keymap, showTooltip, type Tooltip } from "@codemirror/view";

import { isPhone } from "@/hooks/usePhone";
import { getSettings } from "@/lib/settings";

import { explainLine } from "./explain";
import { stripComment } from "./parse-line";
import { renderExplanation } from "./render";

/**
 * Modo "Explicame esta línea": al pasar el mouse sobre una instrucción (o
 * con el botón «?» de la fila de teclas en el celular, o con Ctrl+I) aparece su ficha: qué
 * hace en lenguaje común, qué registros y flags cambia y un mini ejemplo de
 * antes y después con los operandos de esa línea.
 */

const enabled = () => getSettings().explainLines !== false;

/** Rango con código de la línea (sin sangría ni comentario). */
function codeRange(state: EditorState, pos: number) {
  const line = state.doc.lineAt(pos);
  const code = stripComment(line.text);
  const start = code.length - code.trimStart().length;
  const end = code.trimEnd().length;
  if (end <= start) return null;
  return { line, from: line.from + start, to: line.from + end };
}

function hasError(state: EditorState, from: number, to: number) {
  let found = false;
  forEachDiagnostic(state, (_, dFrom, dTo) => {
    if (dFrom <= to && dTo >= from) found = true;
  });
  return found;
}

function tooltipAt(state: EditorState, pos: number, strict: boolean): Tooltip | null {
  const range = codeRange(state, pos);
  if (!range) return null;
  if (strict && (pos < range.from || pos > range.to)) return null;
  // Si la línea tiene un error, se muestra solo el cartel del error
  if (hasError(state, range.line.from, range.line.to)) return null;
  const info = explainLine(state.doc.toString(), range.line.number);
  if (!info) return null;
  return {
    pos: range.from,
    end: range.to,
    above: false,
    create: () => ({ dom: renderExplanation(info) }),
  };
}

let lastPointer = "mouse";

const hover = hoverTooltip(
  (view, pos) => {
    if (!enabled() || lastPointer === "touch") return null;
    return tooltipAt(view.state, pos, true);
  },
  { hoverTime: 400 },
);

/** Ficha fija: al tocar una línea (celular) o con Ctrl+I. */
const pin = StateEffect.define<number | null>();

const pinnedTooltip = StateField.define<Tooltip | null>({
  create: () => null,
  update(value, tr) {
    for (const effect of tr.effects) {
      if (effect.is(pin))
        return effect.value === null ? null : tooltipAt(tr.state, effect.value, false);
    }
    return tr.docChanged ? null : value;
  },
  provide: field => showTooltip.from(field),
});

const touchHandlers = EditorView.domEventHandlers({
  pointerdown: event => {
    lastPointer = event.pointerType;
    return false;
  },
  pointerup: (event, view) => {
    if (event.pointerType !== "touch" || !enabled()) return false;
    // En el celular, tocar una línea abre el teclado y la ficha taparía las
    // teclas: ahí se pide con el botón de la fila de teclas (explainAtCursor)
    if (!view.state.readOnly && isPhone()) {
      if (view.state.field(pinnedTooltip) !== null) view.dispatch({ effects: pin.of(null) });
      return false;
    }
    const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
    const current = view.state.field(pinnedTooltip);
    const sameLine =
      current &&
      pos !== null &&
      view.state.doc.lineAt(current.pos).number === view.state.doc.lineAt(pos).number;
    view.dispatch({ effects: pin.of(pos === null || sameLine ? null : pos) });
    return false;
  },
  pointermove: event => {
    lastPointer = event.pointerType;
    return false;
  },
});

const explainKeymap = Prec.high(
  keymap.of([
    {
      key: "Mod-i",
      run: view => {
        const open = view.state.field(pinnedTooltip) !== null;
        view.dispatch({ effects: pin.of(open ? null : view.state.selection.main.head) });
        return true;
      },
    },
    {
      key: "Escape",
      run: view => {
        if (view.state.field(pinnedTooltip) === null) return false;
        view.dispatch({ effects: pin.of(null) });
        return true;
      },
    },
  ]),
);

/** Muestra la ficha de la línea del cursor. Cierra el teclado del celular para que entre. */
export function explainAtCursor(view: EditorView) {
  view.contentDOM.blur();
  view.dispatch({ effects: pin.of(view.state.selection.main.head) });
}

export function explainLines() {
  return [hover, pinnedTooltip, touchHandlers, explainKeymap];
}
