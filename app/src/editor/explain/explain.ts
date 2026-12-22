import { getSyntax } from "@/lib/syntax";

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

  let what = entry.what(line.operands, line.label);
  const origin = line.operands[1] ?? "";
  const pointed = values.addressOf(origin);
  if (pointed) {
    // "Copia el valor de `OFFSET x`" → "Copia la dirección de `x`"
    const operand = origin.replace(/^OFFSET\s+/i, "");
    what = what.replace(`el valor de \`${origin}\``, `la dirección de \`${operand}\``);
    if (getSyntax() === "nasm" && example && !example.note)
      example.note = `Sin corchetes, ${operand} es una dirección. Para usar el valor guardado ahí se escribe [${operand}].`;
  }

  return {
    op: line.op,
    entry,
    line,
    what,
    changes: entry.changes(line.operands, line.label),
    example,
  };
}
