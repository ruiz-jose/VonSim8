import { CATALOG } from "./catalog";
import type { HelpEntry } from "./catalog-types";
import { programContext } from "./context";
import { buildExample, type Example } from "./example";
import { type ParsedLine, parseLine } from "./parse-line";
import { Values } from "./values";

export type LineExplanation = {
  op: string;
  entry: HelpEntry;
  line: ParsedLine;
  what: string;
  changes: string[];
  example: Example | null;
};

/**
 * Arma la ficha de la línea `lineNumber` (1-based) del programa `source`.
 * Devuelve null si la línea no tiene una instrucción o directiva conocida.
 */
export function explainLine(source: string, lineNumber: number): LineExplanation | null {
  const lines = source.split("\n");
  const text = lines[lineNumber - 1];
  if (text === undefined) return null;
  const line = parseLine(text);
  if (!line) return null;
  const entry = CATALOG[line.op];
  if (!entry) return null;

  const values = new Values(programContext(source), lines, lineNumber);
  let example: Example | null = null;
  try {
    example = buildExample(line, values);
  } catch {
    example = null; // una línea a medio escribir no debe romper la ficha
  }

  return {
    op: line.op,
    entry,
    line,
    what: entry.what(line.operands, line.label),
    changes: entry.changes(line.operands, line.label),
    example,
  };
}
