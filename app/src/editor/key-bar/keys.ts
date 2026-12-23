import type { Syntax } from "@vonsim/assembler";

import { stripComment } from "../explain/parse-line";

/** Tecla de la fila de ayuda para escribir en el celular. */
export type Key = {
  label: string;
  /** Texto que se escribe en el cursor. */
  insert: string;
  kind: "instruction" | "register" | "name" | "symbol";
};

/** Instrucciones en el orden en que más se usan, no alfabético. */
const MNEMONICS = [
  ..."MOV ADD SUB CMP JMP JZ JNZ INC DEC HLT INT PUSH POP CALL RET OUT IN".split(" "),
  ..."AND OR XOR NOT NEG MUL DIV JC JNC JS JNS JO JNO ADC SBB IRET CLI STI NOP".split(" "),
];
const REGISTERS = ["AL", "BL", "CL", "DL"];

const TWO_OPERANDS = new Set("MOV ADD ADC SUB SBB CMP AND OR XOR IN OUT".split(" "));
const NO_OPERANDS = new Set("RET IRET CLI STI NOP HLT".split(" "));
const JUMPS = new Set("JMP CALL JZ JNZ JC JNC JS JNS JO JNO".split(" "));

export type Position =
  /** Al principio de la línea: va una instrucción (o el nombre de una variable). */
  | { at: "start" }
  /** Después de un nombre que no es una instrucción: "x " */
  | { at: "after-name" }
  /** Después de DB o EQU. */
  | { at: "data" }
  | { at: "operand"; mnemonic: string; index: number }
  /** Dentro de un comentario o de un texto entre comillas: no hay nada que sugerir. */
  | { at: "none" };

/** Qué se está escribiendo, según el texto de la línea hasta el cursor. */
export function positionAt(before: string): Position {
  const code = stripComment(before);
  if (code.length < before.length) return { at: "none" };
  if ((code.match(/"/g) ?? []).length % 2 === 1) return { at: "none" };

  const text = code.replace(/^\s*\w+:/, "").trimStart();
  const [, first, rest] = /^([A-Z_.]\w*)\s(.*)$/i.exec(text) ?? [];
  if (first === undefined) return { at: "start" };
  const mnemonic = first.toUpperCase();
  if (NO_OPERANDS.has(mnemonic)) return { at: "none" };
  if (MNEMONICS.includes(mnemonic)) {
    return { at: "operand", mnemonic, index: rest.split(",").length - 1 };
  }
  return /^\s*(?:DB|EQU)\s/i.test(rest) ? { at: "data" } : { at: "after-name" };
}

/** Variables (DB), constantes (EQU) y etiquetas del programa, en orden de aparición. */
export function programNames(source: string) {
  const variables: string[] = [];
  const constants: string[] = [];
  const labels: string[] = [];
  const add = (list: string[], name: string) => {
    if (!list.includes(name)) list.push(name);
  };
  for (const line of source.split("\n")) {
    const code = stripComment(line);
    const label = /^\s*([A-Z_]\w*):/i.exec(code);
    if (label) add(labels, label[1]);
    const data = /^\s*([A-Z_]\w*)\s+(DB|EQU)\b/i.exec(code);
    if (data) add(data[2].toUpperCase() === "DB" ? variables : constants, data[1]);
  }
  return { variables, constants, labels };
}

/** El alumno escribe en minúsculas: las teclas hacen lo mismo. */
export function prefersLowercase(source: string): boolean {
  const words =
    source
      .split("\n")
      .map(stripComment)
      .join("\n")
      .match(/\b[a-z]{2,4}\b/gi)
      ?.filter(word => MNEMONICS.includes(word.toUpperCase())) ?? [];
  const lower = words.filter(word => word === word.toLowerCase()).length;
  return lower > words.length / 2;
}

/** Teclas que sirven en ese lugar del programa, las más útiles primero. */
export function keysFor(position: Position, source: string, syntax: Syntax): Key[] {
  const lower = prefersLowercase(source);
  const cased = (text: string) => (lower ? text.toLowerCase() : text);
  const { variables, constants, labels } = programNames(source);
  const name = (text: string, end = ""): Key => ({ label: text, insert: text + end, kind: "name" });
  const word = (text: string, kind: Key["kind"], end = ""): Key => ({
    label: cased(text),
    insert: cased(text) + end,
    kind,
  });

  switch (position.at) {
    case "none":
      return [];
    case "start":
      return MNEMONICS.map(m => word(m, "instruction", NO_OPERANDS.has(m) ? "" : " "));
    case "after-name":
      return [word("DB", "instruction", " "), word("EQU", "instruction", " ")];
    case "data":
      return [{ label: "?", insert: "?", kind: "symbol" }];
    case "operand": {
      const { mnemonic, index } = position;
      if (JUMPS.has(mnemonic)) return labels.map(label => name(label));
      if (mnemonic === "INT") return ["6", "7"].map(n => name(n));
      // Con dos operandos, el primero ya trae la coma
      const end = TWO_OPERANDS.has(mnemonic) && index === 0 ? ", " : "";
      const isPort = (mnemonic === "OUT" && index === 0) || (mnemonic === "IN" && index === 1);
      if (isPort) return constants.map(constant => name(constant, end));
      if (mnemonic === "IN" || mnemonic === "OUT") return [word("AL", "register", end)];

      const registers = REGISTERS.map(register => word(register, "register", end));
      if (mnemonic === "PUSH" || mnemonic === "POP") return registers;
      const memory = variables.map(v => name(syntax === "nasm" ? `[${v}]` : v, end));
      const indirect = word("[BL]", "register", end);
      // Lo que no se puede modificar (constantes, direcciones) va solo como origen
      const isSource = index === 1;
      const addresses = !isSource
        ? []
        : syntax === "nasm"
          ? variables.map(v => name(v))
          : variables.length > 0
            ? [word("OFFSET", "instruction", " ")]
            : [];
      return [
        ...registers,
        ...memory,
        indirect,
        ...(isSource ? constants.map(constant => name(constant)) : []),
        ...addresses,
      ];
    }
  }
}

export type Edit = { from: number; to: number; insert: string; cursor: number };

/**
 * Cómo queda la línea al tocar una tecla. Si ya se escribió el comienzo de la
 * palabra ("mo" y se toca MOV), la completa en lugar de repetirla.
 * Las posiciones son relativas al comienzo de la línea.
 */
export function applyKey(line: string, column: number, insert: string): Edit {
  const typed = /[\w[]*$/.exec(line.slice(0, column))?.[0] ?? "";
  const completes = typed !== "" && insert.toLowerCase().startsWith(typed.toLowerCase());
  const from = completes ? column - typed.length : column;

  // La coma o el espacio que ya están escritos no se repiten
  let text = insert;
  let to = column;
  const after = line.slice(column);
  if (text.endsWith(", ") && /^\s*,/.test(after)) text = text.slice(0, -2);
  else if (text.endsWith(" ") && after.startsWith(" ")) to = column + 1;

  // Separar de lo anterior: "MOV AL,BL" queda "MOV AL, BL"
  const previous = line.slice(0, from).at(-1);
  if (previous === "," && /^[\w[]/.test(text)) text = ` ${text}`;
  return { from, to, insert: text, cursor: from + text.length };
}
