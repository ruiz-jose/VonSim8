/**
 * Separa una línea de código assembly en sus partes (etiqueta, mnemónico u
 * operación, operandos) para armar la ficha "Explicame esta línea".
 *
 * No reemplaza al ensamblador: solo necesita entender la línea lo suficiente
 * para explicarla, aunque el resto del programa tenga errores.
 */

export type ParsedLine = {
  /** Etiqueta de código ("bucle:") o nombre de variable/constante ("x DB 3"). */
  label: string | null;
  /** Mnemónico o directiva en mayúsculas (MOV, DB, ORG…). */
  op: string;
  /** Operandos tal como se escribieron, sin espacios de más. */
  operands: string[];
  /** Columna (0-based) donde empieza y termina el mnemónico dentro de la línea. */
  opFrom: number;
  opTo: number;
};

/** Quita el comentario (lo que sigue a ";" fuera de comillas). */
export function stripComment(text: string): string {
  let quote: string | null = null;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === ";") return text.slice(0, i);
  }
  return text;
}

/** Divide los operandos por comas que no estén dentro de comillas o corchetes. */
export function splitOperands(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  let quote: string | null = null;
  let depth = 0;
  for (const c of text) {
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "[") depth++;
    else if (c === "]") depth--;
    else if (c === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += c;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const WORD = /[A-Z_.]\w*/iy;

function wordAt(text: string, from: number): { word: string; to: number } | null {
  WORD.lastIndex = from;
  const m = WORD.exec(text);
  return m ? { word: m[0], to: from + m[0].length } : null;
}

function skipSpaces(text: string, i: number) {
  while (i < text.length && /\s/.test(text[i])) i++;
  return i;
}

const DIRECTIVES_AFTER_NAME = new Set(["DB", "DW", "EQU"]);

export function parseLine(rawText: string): ParsedLine | null {
  const text = stripComment(rawText);
  let i = skipSpaces(text, 0);
  const first = wordAt(text, i);
  if (!first) return null;

  let label: string | null = null;
  let opWord = first;
  let opFrom = i;

  if (text[first.to] === ":") {
    // "bucle: MOV AL, 1" o una etiqueta sola
    label = first.word;
    i = skipSpaces(text, first.to + 1);
    const next = wordAt(text, i);
    if (!next) return null;
    opWord = next;
    opFrom = i;
  } else {
    // "x DB 3" / "TAM EQU 5": el primer nombre es la variable
    const j = skipSpaces(text, first.to);
    const second = wordAt(text, j);
    if (second && j > first.to && DIRECTIVES_AFTER_NAME.has(second.word.toUpperCase())) {
      label = first.word;
      opWord = second;
      opFrom = j;
    }
  }

  const rest = text.slice(opWord.to).trim();
  return {
    label,
    op: opWord.word.toUpperCase(),
    operands: rest ? splitOperands(rest) : [],
    opFrom,
    opTo: opWord.to,
  };
}
