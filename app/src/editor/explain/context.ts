import type { Syntax } from "@vonsim/assembler";

import { assembleProgram, getSyntax } from "@/lib/syntax";

import { parseLine } from "./parse-line";

/**
 * Lo que la ficha necesita saber del resto del programa para armar un
 * ejemplo con valores reales: el valor inicial de cada variable (DB), el de
 * cada constante (EQU) y, si el programa ensambla, las direcciones de
 * variables y etiquetas.
 */
export type ProgramContext = {
  syntax: Syntax;
  /** Valores iniciales de cada variable, por nombre en mayúsculas. */
  vars: Map<string, { name: string; values: (number | null)[] }>;
  constants: Map<string, number>;
  /** Dirección de cada variable o etiqueta, por nombre en mayúsculas. */
  addresses: Map<string, number>;
  /** Dirección de la instrucción que sigue a cada línea (1-based). */
  nextAddress: Map<number, number>;
};

/** Convierte un literal de VonSim (10, 0Ah, 1010b, 'A') en número. */
export function parseNumber(text: string): number | null {
  const t = text.trim();
  let m: RegExpExecArray | null;
  if ((m = /^'(.)'$/.exec(t))) return m[1].charCodeAt(0);
  const negative = t.startsWith("-");
  const body = negative ? t.slice(1).trim() : t;
  let value: number | null = null;
  if (/^[01]+b$/i.test(body)) value = parseInt(body.slice(0, -1), 2);
  else if (/^\d[\da-f]*h$/i.test(body)) value = parseInt(body.slice(0, -1), 16);
  else if (/^\d+$/.test(body)) value = parseInt(body, 10);
  if (value === null) return null;
  return negative ? -value : value;
}

/** Valores de una lista de DB: números, letras de un texto o null para "?". */
export function dataValues(operands: string[], constants: Map<string, number>) {
  const values: (number | null)[] = [];
  for (const op of operands) {
    if (op === "?") values.push(null);
    else if (/^".*"$/.test(op)) for (const c of op.slice(1, -1)) values.push(c.charCodeAt(0));
    else values.push(parseNumber(op) ?? constants.get(op.toUpperCase()) ?? null);
  }
  return values;
}

let cache: { source: string; context: ProgramContext } | null = null;

export function programContext(source: string): ProgramContext {
  const syntax = getSyntax();
  if (cache?.source === source && cache.context.syntax === syntax) return cache.context;

  const context: ProgramContext = {
    syntax,
    vars: new Map(),
    constants: new Map(),
    addresses: new Map(),
    nextAddress: new Map(),
  };

  const lines = source.split("\n");
  for (const line of lines) {
    const parsed = parseLine(line);
    if (parsed?.op !== "EQU" || !parsed.label) continue;
    const value = parseNumber(parsed.operands[0] ?? "");
    if (value !== null) context.constants.set(parsed.label.toUpperCase(), value);
  }
  for (const line of lines) {
    const parsed = parseLine(line);
    if (!parsed?.label || (parsed.op !== "DB" && parsed.op !== "DW")) continue;
    context.vars.set(parsed.label.toUpperCase(), {
      name: parsed.label,
      values: dataValues(parsed.operands, context.constants),
    });
  }

  const result = assembleProgram(source);
  if (result.success) {
    const lineOf = (offset: number) => source.slice(0, offset).split("\n").length;
    for (const data of result.data) {
      if (data.label) context.addresses.set(data.label.toUpperCase(), data.start.value);
    }
    for (const instruction of result.instructions) {
      const start = instruction.start.value;
      if (instruction.label) context.addresses.set(instruction.label.toUpperCase(), start);
      context.nextAddress.set(lineOf(instruction.position.start), start + instruction.length);
    }
  }

  cache = { source, context };
  return context;
}
