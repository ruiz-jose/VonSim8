import { type EditorState, StateField } from "@codemirror/state";
import { Decoration, type DecorationSet, EditorView } from "@codemirror/view";

import { stripComment } from "./explain/parse-line";
import { programNames } from "./key-bar/keys";

/**
 * Formato del programa en el editor, más allá del color de cada palabra:
 *
 * - los comentarios se leen como texto (letra común, no de código) y los que
 *   ocupan toda la línea forman una nota;
 * - cada nombre definido en el programa tiene el color de lo que es: variable,
 *   constante o etiqueta;
 * - los renglones que no entran siguen abajo, alineados con el comentario.
 *
 * Los estilos están en styles.css. Nada de esto cambia el texto del programa.
 */

export type LineStyle = {
  classes: string[];
  /** Columna donde sigue el renglón si no entra: el texto del comentario. */
  hang: number;
  /** Columna del ";", o null si la línea no tiene comentario. */
  comment: number | null;
  /** El comentario está alineado con espacios: necesita letra de ancho fijo. */
  aligned: boolean;
};

const isNote = (line: string | undefined) => line !== undefined && /^\s*;/.test(line);

/** Cómo se muestra la línea `index` (desde 0) del programa. */
export function lineStyle(lines: string[], index: number): LineStyle {
  const text = lines[index];
  const code = stripComment(text);
  const comment = code.length < text.length ? code.length : null;
  const body = comment === null ? "" : text.slice(comment + 1);
  const aligned = /\S {2,}\S/.test(body);

  if (!isNote(text))
    return { classes: [], hang: comment === null ? 0 : comment + 1.5, comment, aligned };

  const classes = ["cm-note"];
  if (aligned) classes.push("cm-note-aligned");
  if (!isNote(lines[index - 1])) classes.push("cm-note-first");
  if (!isNote(lines[index + 1])) classes.push("cm-note-last");
  // La primera línea del programa es su título
  if (index === 0 && body.trim()) classes.push("cm-note-title");
  return { classes, hang: body.length - body.trimStart().length, comment, aligned };
}

export type NameKind = "variable" | "constant" | "label";

/** Dónde aparecen, dentro de una línea, los nombres definidos en el programa. */
export function namesInLine(text: string, kinds: Map<string, NameKind>) {
  // Lo que está entre comillas no son nombres; se tapa para no mover las columnas
  const code = stripComment(text).replace(/"[^"]*"?|'[^']*'?/g, quoted =>
    " ".repeat(quoted.length),
  );
  const found: { from: number; to: number; kind: NameKind }[] = [];
  for (const match of code.matchAll(/\w+/g)) {
    const kind = kinds.get(match[0].toUpperCase());
    if (kind) found.push({ from: match.index, to: match.index + match[0].length, kind });
  }
  return found;
}

export function nameKinds(source: string): Map<string, NameKind> {
  const { variables, constants, labels } = programNames(source);
  const kinds = new Map<string, NameKind>();
  for (const name of labels) kinds.set(name.toUpperCase(), "label");
  for (const name of constants) kinds.set(name.toUpperCase(), "constant");
  for (const name of variables) kinds.set(name.toUpperCase(), "variable");
  return kinds;
}

const semicolonMark = Decoration.mark({ class: "cm-comment-start" });
const commentMark = Decoration.mark({ class: "cm-comment" });
const alignedCommentMark = Decoration.mark({ class: "cm-comment cm-comment-aligned" });
const nameMarks: Record<NameKind, Decoration> = {
  variable: Decoration.mark({ class: "cm-name-variable" }),
  constant: Decoration.mark({ class: "cm-name-constant" }),
  label: Decoration.mark({ class: "cm-name-label" }),
};

function decorate(state: EditorState): DecorationSet {
  const source = state.doc.toString();
  const lines = source.split("\n");
  const kinds = nameKinds(source);
  const ranges = [];

  let start = 0;
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i];
    const { classes, hang, comment, aligned } = lineStyle(lines, i);
    if (classes.length > 0 || hang > 0) {
      const attributes = { class: classes.join(" "), style: `--hang: ${hang}` };
      ranges.push(Decoration.line({ attributes }).range(start));
    }
    for (const { from, to, kind } of namesInLine(text, kinds)) {
      ranges.push(nameMarks[kind].range(start + from, start + to));
    }
    if (comment !== null) {
      const at = start + comment;
      const end = start + text.length;
      ranges.push(semicolonMark.range(at, at + 1));
      if (end > at + 1) {
        ranges.push((aligned ? alignedCommentMark : commentMark).range(at + 1, end));
      }
    }
    start += text.length + 1;
  }
  return Decoration.set(ranges, true);
}

export const programStyle = StateField.define<DecorationSet>({
  create: decorate,
  update: (value, tr) => (tr.docChanged ? decorate(tr.state) : value),
  provide: field => EditorView.decorations.from(field),
});
