import { Compartment, EditorState, RangeSet, StateEffect, StateField } from "@codemirror/state";
import { Decoration, EditorView, gutterLineClass, GutterMarker } from "@codemirror/view";

import type { InstructionMark } from "./instruction-mark";
import { RoutineNoticeWidget } from "./routine-notice";

export const readOnly = new Compartment();

export function setReadOnly(value: boolean) {
  if (!window.codemirror) return;
  window.codemirror.dispatch({
    effects: readOnly.reconfigure(EditorState.readOnly.of(value)),
  });
}

const addLineHighlight = StateEffect.define<number | null>();
const addCurrentInstructionHighlight = StateEffect.define<InstructionMark | null>();

export const lineHighlightField = StateField.define({
  create() {
    return Decoration.none;
  },
  update(oldLines, tr) {
    let lines = oldLines.map(tr.changes);
    for (const e of tr.effects) {
      if (e.is(addLineHighlight)) {
        lines = Decoration.none;
        if (e.value !== null) {
          lines = lines.update({ add: [lineHighlightMark.range(e.value)] });
        }
      }
      if (e.is(addCurrentInstructionHighlight)) {
        lines = Decoration.none;
        if (e.value !== null) {
          const line = tr.state.doc.lineAt(e.value.position);
          const add = [currentInstructionMark.range(line.from)];
          if (e.value.routine) {
            add.push(
              Decoration.widget({
                widget: new RoutineNoticeWidget(e.value.routine),
                block: true,
                side: 1,
              }).range(line.to),
            );
          }
          lines = lines.update({ add, sort: true });
        }
      }
    }
    return lines;
  },
  provide: f => [
    EditorView.decorations.from(f),
    // La misma línea se marca en el margen, con una flecha
    gutterLineClass.compute([f], state => {
      const iter = state.field(f).iter();
      for (; iter.value; iter.next()) {
        if (iter.value === currentInstructionMark) {
          return RangeSet.of([currentInstructionGutter.range(iter.from)]);
        }
      }
      return RangeSet.empty;
    }),
  ],
});

const lineHighlightMark = Decoration.line({
  class:
    "!bg-gradient-to-r !from-mantis-500/8 !via-mantis-500/5 !to-transparent !border-l-2 !border-mantis-400/40 !shadow-sm",
});

const currentInstructionMark = Decoration.line({
  class: "cm-current-instruction",
});

const currentInstructionGutter = new (class extends GutterMarker {
  elementClass = "cm-current-instruction-gutter";
})();

export function highlightLine(pos: number | null) {
  if (!window.codemirror) return;

  if (pos === null) {
    window.codemirror.dispatch({ effects: addLineHighlight.of(null) });
  } else {
    // Validar que la posición está dentro del documento
    const docLength = window.codemirror.state.doc.length;
    if (pos >= docLength) {
      // La instrucción está fuera del documento (probablemente una rutina del sistema inyectada)
      // No resaltar nada
      window.codemirror.dispatch({ effects: addLineHighlight.of(null) });
      return;
    }

    try {
      const docPosition = window.codemirror.state.doc.lineAt(pos).from;
      window.codemirror.dispatch({ effects: addLineHighlight.of(docPosition) });
    } catch (error) {
      // Si hay algún error al obtener la línea, no resaltar
      console.warn(`No se puede resaltar la posición ${pos} en el documento`, error);
      window.codemirror.dispatch({ effects: addLineHighlight.of(null) });
    }
  }
}

/**
 * Marca la línea de la instrucción en curso. Si es de una rutina del sistema,
 * agrega debajo un aviso con el nombre de la rutina (ver `instructionMark`).
 */
export function highlightCurrentInstruction(mark: InstructionMark | null) {
  if (!window.codemirror) return;
  const { doc } = window.codemirror.state;

  window.codemirror.dispatch({
    effects: addCurrentInstructionHighlight.of(mark && mark.position < doc.length ? mark : null),
  });
}
