import type { AluSnapshot } from "./state";

/** Cómo se muestra cada operación: el signo grande y qué hace, en palabras. */
const OPERATIONS: Record<string, { symbol: string; meaning: string }> = {
  ADD: { symbol: "+", meaning: "suma" },
  ADC: { symbol: "+", meaning: "suma" },
  SUB: { symbol: "−", meaning: "resta" },
  SBB: { symbol: "−", meaning: "resta" },
  CMP: { symbol: "−", meaning: "compara" },
  MUL: { symbol: "×", meaning: "multiplica" },
  DIV: { symbol: "÷", meaning: "divide" },
  INC: { symbol: "+", meaning: "suma 1" },
  DEC: { symbol: "−", meaning: "resta 1" },
  NEG: { symbol: "±", meaning: "cambia signo" },
  AND: { symbol: "AND", meaning: "bit a bit" },
  OR: { symbol: "OR", meaning: "bit a bit" },
  XOR: { symbol: "XOR", meaning: "bit a bit" },
  NOT: { symbol: "NOT", meaning: "invierte bits" },
};

export const aluOperation = (name: string) => OPERATIONS[name] ?? { symbol: name, meaning: "" };

/** Bits de FLAGS (https://vonsim.github.io/docs/cpu/#flags) */
const FLAG_BITS = { Z: 0, C: 1, O: 2, S: 3, I: 4 } as const;
export type FlagName = keyof typeof FLAG_BITS;

export const FLAG_HINTS: Record<FlagName, string> = {
  Z: "Z (cero): se prende si el resultado es 0",
  C: "C (acarreo): se prende si la cuenta sin signo no entra en 8 bits",
  O: "O (desborde): se prende si la cuenta con signo no entra en 8 bits",
  S: "S (signo): se prende si el resultado es negativo",
  I: "I (interrupciones): habilita las interrupciones",
};

export const flagBit = (flags: number, flag: FlagName) => (flags >> FLAG_BITS[flag]) & 1;

export type AluRegister = "AL" | "BL" | "CL" | "DL" | "MBR" | "id";

/** De dónde sale cada operando de la ALU y a dónde va el resultado. */
export type AluRoles = {
  /** Nombre de la instrucción (INC la hace la ALU con una suma) */
  name: string;
  left: AluRegister;
  /** null: no hay segundo operando (NOT, NEG); "1": la constante de INC y DEC */
  right: AluRegister | "1" | null;
  /** null: el resultado no se guarda (CMP) */
  destination: AluRegister | null;
};

const REGISTERS = ["AL", "BL", "CL", "DL"];
/** Los datos de la memoria y los inmediatos llegan por el MBR. */
const sourceOf = (operand: string) =>
  (REGISTERS.includes(operand) ? operand : "MBR") as AluRegister;

/** null si la instrucción no usa la ALU. */
export function aluRoles(name: string, operands: readonly string[]): AluRoles | null {
  const [first = "", second = ""] = operands;
  switch (name) {
    case "ADD":
    case "ADC":
    case "SUB":
    case "SBB":
    case "CMP":
    case "AND":
    case "OR":
    case "XOR": {
      // En `ADD [20h], 5` el dato inmediato espera en id mientras se lee la memoria
      const waitsInId = first.startsWith("[") && !REGISTERS.includes(second);
      return {
        name,
        left: sourceOf(first),
        right: waitsInId ? "id" : sourceOf(second),
        destination: name === "CMP" ? null : sourceOf(first),
      };
    }
    case "INC":
    case "DEC":
      return { name, left: sourceOf(first), right: "1", destination: sourceOf(first) };
    case "NOT":
    case "NEG":
      return { name, left: sourceOf(first), right: null, destination: sourceOf(first) };
    case "MUL":
    case "DIV":
      // AL es siempre el primer operando; el resultado usa AL y también DL
      return { name, left: "AL", right: sourceOf(first), destination: "AL" };
    default:
      return null;
  }
}

export const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
const binary = (n: number) =>
  n
    .toString(2)
    .padStart(8, "0")
    .replace(/(.{4})/, "$1 ");

type Result = Pick<AluSnapshot, "operation" | "result" | "resultHigh">;
type Calculation = Result & Pick<AluSnapshot, "left" | "right">;

/** Resultado en hexadecimal. MUL da 16 bits (DL:AL, ej. "0200"). */
export function aluResult(s: Result) {
  if (s.operation === "MUL") return `${hex(s.resultHigh ?? 0)}${hex(s.result)}`;
  return hex(s.result);
}

/**
 * La misma cuenta en decimal, para las operaciones aritméticas (ej.
 * "3 + 2 = 5"). Se muestra el valor verdadero aunque no entre en 8 bits.
 */
export function aluDecimal(s: Calculation): string | null {
  switch (s.operation) {
    case "ADD":
      return `${s.left} + ${s.right} = ${s.left + s.right}`;
    case "SUB":
      return `${s.left} − ${s.right} = ${s.left - s.right}`.replace("= -", "= −");
    case "MUL":
      return `${s.left} × ${s.right} = ${(s.resultHigh ?? 0) * 256 + s.result}`;
    case "DIV":
      return `${s.left} ÷ ${s.right} = ${s.result}`;
    default:
      return null;
  }
}

/** Los bits de cada operando y del resultado, para las operaciones lógicas. */
export function aluBits(s: Calculation): string[] | null {
  if (s.operation === "NOT") return [binary(s.left), binary(s.result)];
  if (!["AND", "OR", "XOR"].includes(s.operation)) return null;
  return [binary(s.left), binary(s.right), binary(s.result)];
}

/** Lo que conviene aclarar del resultado, en pocas palabras. */
export function aluNote(s: Calculation, instruction: string): string | null {
  // CMP la hace la ALU con una resta, pero solo cambia los flags
  if (instruction === "CMP") return "no se guarda";
  if (s.operation === "DIV") return `resto ${hex(s.resultHigh ?? 0)} → DL`;
  if (s.operation === "ADD" && s.left + s.right > 0xff) return "no entra en 8 bits";
  if (s.operation === "SUB" && s.left < s.right) return "da negativo";
  return null;
}
