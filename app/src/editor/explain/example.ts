import { aluBinary, aluUnary, type FlagValues } from "./alu";
import type { ParsedLine } from "./parse-line";
import { outputEffect } from "./ports";
import { type Cell, cellOf, fmt, hexOnly, type Values, withBits } from "./values";

/** Mini ejemplo "antes → después" con los operandos reales de la línea. */
export type Example = {
  before: Cell[];
  after: Cell[];
  flags?: FlagValues;
  /** Casos alternativos (saltos condicionales). */
  cases?: string[];
  note?: string;
};

export const JUMP_FLAGS: Record<string, [flag: string, value: 0 | 1]> = {
  JZ: ["Z", 1],
  JNZ: ["Z", 0],
  JC: ["C", 1],
  JNC: ["C", 0],
  JS: ["S", 1],
  JNS: ["S", 0],
  JO: ["O", 1],
  JNO: ["O", 0],
};

const ALU_BINARY = new Set(["ADD", "ADC", "SUB", "SBB", "CMP", "AND", "OR", "XOR"]);
const ALU_UNARY = new Set(["INC", "DEC", "NEG", "NOT"]);

const compact = (cells: (Cell | null | undefined)[]) => cells.filter((c): c is Cell => !!c);
const addr = (n: number | null, fallback: string) => (n === null ? fallback : hexOnly(n));

function textFromMemory(values: (number | null)[] | null, count: number): string | null {
  if (!values) return null;
  const chars = values.slice(0, count).map(v => (v === null ? "?" : String.fromCharCode(v)));
  return chars.length ? `"${chars.join("")}"` : null;
}

export function buildExample(line: ParsedLine, v: Values): Example | null {
  const { op, operands } = line;
  const [first = "", second = ""] = operands;

  if (op === "MOV") {
    const dst = v.resolve(first);
    const src = v.resolve(second);
    const value = src.kind === "label" ? 0 : src.value;
    const before = compact([
      src.kind === "mem" ? src.pointer : null,
      dst.kind === "mem" ? dst.pointer : null,
      cellOf(dst, dst.kind === "reg" ? 0 : undefined),
      cellOf(src),
    ]);
    return { before, after: compact([cellOf(dst, value, true)]) };
  }

  if (ALU_BINARY.has(op)) {
    const a = v.resolve(first);
    const b = v.resolve(second);
    const av = a.kind === "label" ? 0 : a.value;
    const bv = b.kind === "label" ? 0 : b.value;
    const carry = op === "ADC" || op === "SBB" ? 1 : 0;
    const { result, flags } = aluBinary(op, av, bv, carry);
    const before = compact([
      a.kind === "mem" ? a.pointer : null,
      b.kind === "mem" ? b.pointer : null,
      cellOf(a),
      cellOf(b),
      carry ? { name: "C", value: "1" } : null,
    ]);
    const after = op === "CMP" ? [] : compact([cellOf(a, result, true)]);
    const note =
      op === "CMP"
        ? `${a.name} y ${b.name} no cambian. ` +
          (flags.Z
            ? "Z = 1: son iguales."
            : flags.C
              ? "C = 1: el primero es menor."
              : "Z = 0 y C = 0: el primero es mayor.")
        : undefined;
    return { before, after, flags, note };
  }

  if (ALU_UNARY.has(op)) {
    const a = v.resolve(first);
    const av = a.kind === "label" ? 0 : a.value;
    const { result, flags } = aluUnary(op, av);
    return {
      before: compact([a.kind === "mem" ? a.pointer : null, cellOf(a)]),
      after: compact([cellOf(a, result, true)]),
      flags,
    };
  }

  if (op === "MUL" || op === "DIV") {
    const al = v.resolve("AL");
    const reg = v.resolve(first || "BL");
    const a = al.kind === "label" ? 0 : al.value;
    const b = reg.kind === "label" ? 0 : reg.value;
    const before = compact([cellOf(al), first.toUpperCase() === "AL" ? null : cellOf(reg)]);
    if (op === "MUL") {
      const product = a * b;
      const high = Math.floor(product / 256);
      const low = product % 256;
      const overflow: 0 | 1 = high !== 0 ? 1 : 0;
      return {
        before,
        after: [
          { name: "DL", value: fmt(high), changed: true },
          { name: "AL", value: fmt(low), changed: true },
        ],
        flags: { C: overflow, O: overflow },
        note: `${hexOnly(a)} × ${hexOnly(b)} = ${product.toString(16).toUpperCase().padStart(4, "0")}h: ${
          high
            ? "no entra en AL, la parte alta queda en DL."
            : "entra en AL, así que DL queda en 0."
        }`,
      };
    }
    if (b === 0) {
      return {
        before,
        after: [],
        note: "Dividir por cero no tiene resultado: la CPU guarda FLAGS e IP en la pila y salta a la rutina de la interrupción 0 (la dirección que está en la celda 00h).",
      };
    }
    return {
      before,
      after: [
        { name: "AL", value: fmt(Math.floor(a / b)), changed: true },
        { name: "DL", value: fmt(a % b), changed: true },
      ],
      note: `${a} ÷ ${b} = ${Math.floor(a / b)} y sobra ${a % b}: el cociente va a AL y el resto a DL.`,
    };
  }

  if (op === "PUSH" || op === "PUSHF") {
    const value = op === "PUSH" ? v.resolve(first) : null;
    const shown = value && value.kind !== "label" ? value.value : 0x02;
    return {
      before: compact([
        value ? cellOf(value) : { name: "Flags", value: "02h" },
        { name: "SP", value: "FFh" },
      ]),
      after: [
        { name: "SP", value: "FEh", changed: true },
        { name: "Memoria[FEh]", value: fmt(shown), changed: true },
      ],
    };
  }

  if (op === "POP" || op === "POPF") {
    const reg = op === "POP" ? first || "registro" : "Flags";
    return {
      before: [
        { name: "SP", value: "FEh" },
        { name: "Memoria[FEh]", value: op === "POP" ? fmt(7) : "02h" },
      ],
      after: [
        { name: reg, value: op === "POP" ? fmt(7) : "02h", changed: true },
        { name: "SP", value: "FFh", changed: true },
      ],
      note: op === "POPF" ? "02h en Flags es C = 1 y los demás en 0." : undefined,
    };
  }

  if (op === "IN") {
    const port = v.immediate(second);
    const sample = port === 0x30 ? 0x0f : 0x01;
    return {
      before: [
        { name: `Puerto ${port === null ? second : hexOnly(port)}`, value: withBits(sample) },
      ],
      after: [{ name: first || "AL", value: withBits(sample), changed: true }],
      note: port === 0x30 ? "0Fh = llaves 0 a 3 en 1 y las demás en 0." : undefined,
    };
  }

  if (op === "OUT") {
    const port = v.immediate(first);
    const value = v.resolve(second || "AL");
    const val = value.kind === "label" ? 0 : value.value;
    return {
      before:
        value.kind === "reg" || value.kind === "mem"
          ? [{ name: value.name, value: withBits(val) }]
          : [],
      after: [
        {
          name: `Puerto ${port === null ? first : hexOnly(port)}`,
          value: withBits(val),
          changed: true,
        },
      ],
      note: outputEffect(port, val) ?? undefined,
    };
  }

  if (op === "JMP" || op === "CALL") {
    const target = addr(v.address(first), `dirección de ${first}`);
    const next = addr(v.next, "la siguiente");
    if (op === "JMP")
      return {
        before: [{ name: "IP", value: next }],
        after: [{ name: "IP", value: target, changed: true }],
      };
    return {
      before: [
        { name: "IP", value: next },
        { name: "SP", value: "FFh" },
      ],
      after: [
        { name: "SP", value: "FEh", changed: true },
        { name: "Memoria[FEh]", value: next, changed: true },
        { name: "IP", value: target, changed: true },
      ],
      note: `En la pila queda ${next}: la dirección a la que va a volver RET.`,
    };
  }

  if (op in JUMP_FLAGS) {
    const [flag, value] = JUMP_FLAGS[op];
    const target = addr(v.address(first), first);
    const next = addr(v.next, "la siguiente instrucción");
    return {
      before: [],
      after: [],
      cases: [
        `Si ${flag} = ${value}: IP ← ${target} y salta a ${first}.`,
        `Si ${flag} = ${1 - value}: IP queda en ${next} y sigue abajo.`,
      ],
    };
  }

  if (op === "RET") {
    return {
      before: [
        { name: "SP", value: "FEh" },
        { name: "Memoria[FEh]", value: "0Ah (10)" },
      ],
      after: [
        { name: "IP", value: "0Ah (10)", changed: true },
        { name: "SP", value: "FFh", changed: true },
      ],
    };
  }

  if (op === "INT") return interruptExample(v.immediate(first), v);

  if (op === "IRET") {
    return {
      before: [
        { name: "SP", value: "FDh" },
        { name: "Memoria[FDh]", value: "0Ah (10)" },
        { name: "Memoria[FEh]", value: "10h (16)" },
      ],
      after: [
        { name: "IP", value: "0Ah (10)", changed: true },
        { name: "Flags", value: "10h (16)", changed: true },
        { name: "SP", value: "FFh", changed: true },
      ],
      note: "10h en Flags es I = 1: las interrupciones vuelven a estar permitidas.",
    };
  }

  if (op === "CLI" || op === "STI")
    return { before: [], after: [], flags: { I: op === "STI" ? 1 : 0 } };

  if (op === "DB" || op === "DW") {
    const name = line.label ?? "(sin nombre)";
    const values = v.varValues(name) ?? [];
    const start = v.address(name);
    const cells = values.slice(0, 4).map((value, i) => ({
      name: i === 0 ? `${name}${start === null ? "" : ` (${hexOnly(start)})`}` : `${name}+${i}`,
      value: value === null ? "sin valor" : fmt(value),
      changed: true,
    }));
    const more = values.length > 4 ? `Y ${values.length - 4} celdas más.` : undefined;
    return { before: [], after: cells, note: more };
  }

  return null;
}

function interruptExample(n: number | null, v: Values): Example {
  const bl = v.register("BL");
  if (n === 6) {
    return {
      before: [{ name: "BL", value: hexOnly(bl.value) }],
      after: [
        {
          name: `Memoria[${hexOnly(bl.value)}]${bl.fromVar ? ` (${bl.fromVar})` : ""}`,
          value: "41h (65)",
          changed: true,
        },
      ],
      note: "Si tocás la tecla A, se guarda 41h, su código ASCII.",
    };
  }
  if (n === 7) {
    const al = v.register("AL");
    const text = bl.fromVar ? textFromMemory(v.varValues(bl.fromVar), al.value) : null;
    return {
      before: [
        { name: "BL", value: `${hexOnly(bl.value)}${bl.fromVar ? ` (${bl.fromVar})` : ""}` },
        { name: "AL", value: fmt(al.value) },
      ],
      after: [{ name: "Pantalla", value: text ?? `${al.value} caracteres`, changed: true }],
    };
  }
  const where = n === null ? "el vector" : `la celda ${hexOnly(n)} del vector`;
  return {
    before: [
      { name: "IP", value: addr(v.next, "la siguiente") },
      { name: "SP", value: "FFh" },
    ],
    after: [
      { name: "SP", value: "FDh", changed: true },
      { name: "IP", value: `lo que dice ${where}`, changed: true },
    ],
    flags: { I: 0 },
    note: "En la pila quedan Flags (FEh) y la dirección de retorno (FDh).",
  };
}
