import { byte } from "./values";

export type FlagName = "Z" | "C" | "S" | "O" | "I";
export type FlagValues = Partial<Record<FlagName, 0 | 1>>;

const sign = (n: number) => (byte(n) & 0x80 ? 1 : 0);
const bit = (b: boolean): 0 | 1 => (b ? 1 : 0);

/** Calcula el resultado y los flags de una operación de la ALU de 8 bits. */
export function aluBinary(
  op: string,
  a: number,
  b: number,
  carryIn = 0,
): { result: number; flags: FlagValues } {
  let raw: number;
  let C: 0 | 1 = 0;
  let O: 0 | 1 = 0;
  switch (op) {
    case "ADD":
    case "ADC":
      raw = a + b + (op === "ADC" ? carryIn : 0);
      C = bit(raw > 255);
      O = bit(sign(a) === sign(b) && sign(raw) !== sign(a));
      break;
    case "SUB":
    case "SBB":
    case "CMP":
      raw = a - b - (op === "SBB" ? carryIn : 0);
      C = bit(raw < 0);
      O = bit(sign(a) !== sign(b) && sign(raw) !== sign(a));
      break;
    case "AND":
      raw = a & b;
      break;
    case "OR":
      raw = a | b;
      break;
    default:
      raw = a ^ b;
  }
  const result = byte(raw);
  return { result, flags: { Z: bit(result === 0), C, S: sign(result), O } };
}

export function aluUnary(op: string, a: number): { result: number; flags: FlagValues } {
  let result: number;
  const flags: FlagValues = {};
  switch (op) {
    case "INC":
      result = byte(a + 1);
      flags.O = bit(sign(a) === 0 && sign(result) === 1);
      break;
    case "DEC":
      result = byte(a - 1);
      flags.O = bit(sign(a) === 1 && sign(result) === 0);
      break;
    case "NEG":
      result = byte(-a);
      flags.C = bit(a !== 0);
      flags.O = bit(byte(a) === 0x80);
      break;
    default:
      result = byte(~a);
      flags.C = 0;
      flags.O = 0;
  }
  flags.Z = bit(result === 0);
  flags.S = sign(result);
  return { result, flags };
}
