import { REGISTERS } from "@vonsim/assembler";

import { parseNumber, type ProgramContext } from "./context";
import { parseLine } from "./parse-line";

/** Celda de la tabla antes/después de la ficha. */
export type Cell = { name: string; value: string; changed?: boolean };

export const byte = (n: number) => ((n % 256) + 256) % 256;

/** 05h, 0Ah (10)… el decimal ayuda a los que recién empiezan con hexadecimal. */
export function fmt(n: number): string {
  const v = byte(n);
  const hex = `${v.toString(16).toUpperCase().padStart(2, "0")}h`;
  return v < 10 ? hex : `${hex} (${v})`;
}

/** 04h = 00000100b: en los puertos importa cada bit. */
export const withBits = (n: number) => `${hexOnly(n)} = ${byte(n).toString(2).padStart(8, "0")}b`;

export const hexOnly = (n: number) => `${byte(n).toString(16).toUpperCase().padStart(2, "0")}h`;

const SAMPLE_REGISTER: Record<string, number> = { AL: 5, BL: 3, CL: 2, DL: 4 };
const DEFAULT_ADDRESS = 0x80;
const DEFAULT_MEMORY = 7;

export const isRegister = (text: string) =>
  (REGISTERS as readonly string[]).includes(text.toUpperCase());

export type Resolved =
  | { kind: "reg"; name: string; value: number; fromVar?: string }
  | { kind: "imm"; name: string; value: number }
  | { kind: "mem"; name: string; value: number; pointer?: Cell }
  | { kind: "label"; name: string; address: number | null };

/**
 * Herramienta para resolver los operandos de una línea con valores
 * creíbles: los de las variables del programa, los de un `MOV reg, valor`
 * anterior o, si no hay nada, valores de muestra.
 */
export class Values {
  constructor(
    private ctx: ProgramContext,
    private lines: string[],
    /** Línea de la instrucción (1-based). */
    private lineNumber: number,
  ) {}

  /** Dirección de la instrucción siguiente, si el programa ensambla. */
  get next(): number | null {
    return this.ctx.nextAddress.get(this.lineNumber) ?? null;
  }

  address(name: string): number | null {
    return this.ctx.addresses.get(name.toUpperCase()) ?? null;
  }

  varValue(name: string, index = 0): number | null {
    const v = this.ctx.vars.get(name.toUpperCase());
    if (!v) return null;
    return v.values[index] ?? 0;
  }

  varValues(name: string): (number | null)[] | null {
    return this.ctx.vars.get(name.toUpperCase())?.values ?? null;
  }

  /**
   * Variable cuya dirección es el operando: `OFFSET x` en MASM, `x` en NASM
   * (con un desplazamiento opcional, como `x + 1`).
   */
  addressOf(text: string): { name: string; index: number } | null {
    const nasm = this.ctx.syntax === "nasm";
    const m = (nasm ? /^(\w+)(?:\s*\+\s*(\w+))?$/ : /^OFFSET\s+(\w+)(?:\s*\+\s*(\w+))?$/i).exec(
      text.trim(),
    );
    if (!m || (nasm && !this.ctx.vars.has(m[1].toUpperCase()))) return null;
    return { name: m[1], index: m[2] ? (parseNumber(m[2]) ?? 0) : 0 };
  }

  /** Dato de memoria que nombra el operando (sin corchetes): `x` o `x + 1`. */
  private variableCell(text: string): number | null {
    const m = /^(\w+)(?:\s*\+\s*(\w+))?$/.exec(text.trim());
    return m ? this.varValue(m[1], m[2] ? (parseNumber(m[2]) ?? 0) : 0) : null;
  }

  /** Número escrito en el código: literal, constante EQU o dirección de una variable. */
  immediate(text: string): number | null {
    const t = text.trim();
    const pointed = this.addressOf(t);
    if (pointed) return (this.address(pointed.name) ?? DEFAULT_ADDRESS) + pointed.index;
    return parseNumber(t) ?? this.ctx.constants.get(t.toUpperCase()) ?? null;
  }

  /** Valor que probablemente tiene el registro: busca un MOV reg, … más arriba. */
  register(name: string): { value: number; fromVar?: string } {
    const upper = name.toUpperCase();
    for (let i = this.lineNumber - 2; i >= 0; i--) {
      const parsed = parseLine(this.lines[i]);
      if (!parsed || parsed.op !== "MOV" || parsed.operands[0]?.toUpperCase() !== upper) continue;
      const src = parsed.operands[1] ?? "";
      const imm = this.immediate(src);
      if (imm !== null) {
        const pointed = this.addressOf(src);
        return { value: byte(imm), fromVar: pointed?.index === 0 ? pointed.name : undefined };
      }
      const fromVar = this.variableCell(src.replace(/^\[(.+)\]$/, "$1"));
      if (fromVar !== null) return { value: fromVar };
      break;
    }
    return { value: SAMPLE_REGISTER[upper] ?? 1 };
  }

  resolve(raw: string): Resolved {
    const text = raw.replace(/^(BYTE|WORD)\s+(PTR\s+)?/i, "").trim();
    if (isRegister(text)) return { kind: "reg", name: text, ...this.register(text) };

    const imm = this.immediate(text);
    if (imm !== null) return { kind: "imm", name: text, value: byte(imm) };

    const bracket = /^\[(.+)\]$/.exec(text);
    if (bracket) {
      const inner = bracket[1].trim();
      if (isRegister(inner)) {
        const ptr = this.register(inner);
        const value = ptr.fromVar ? (this.varValue(ptr.fromVar) ?? DEFAULT_MEMORY) : DEFAULT_MEMORY;
        return {
          kind: "mem",
          name: `${text} (celda ${hexOnly(ptr.value)})`,
          value,
          pointer: { name: inner, value: hexOnly(ptr.value) },
        };
      }
      const cell = this.variableCell(inner);
      if (cell !== null) return { kind: "mem", name: text, value: cell };
      const address = this.immediate(inner);
      if (address !== null) return { kind: "mem", name: text, value: DEFAULT_MEMORY };
      return this.resolve(inner);
    }

    const value = this.variableCell(text);
    if (value !== null) return { kind: "mem", name: text, value };

    return { kind: "label", name: text, address: this.address(text) };
  }
}

/** Celda que muestra un operando (los inmediatos no se muestran: van en la instrucción). */
export function cellOf(op: Resolved, value?: number, changed?: boolean): Cell | null {
  if (op.kind === "imm" || op.kind === "label") return null;
  return { name: op.name, value: fmt(value ?? op.value), changed };
}
