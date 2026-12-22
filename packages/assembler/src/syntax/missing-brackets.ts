import type { Position } from "@vonsim/common/position";

import type { Data, InstructionStatement, Operand } from "../statements";
import type { Register } from "../types";

export type MissingBrackets = {
  /** Operando sin corchetes. */
  position: Position;
  /** Nombre de la variable, en mayúsculas. */
  label: string;
};

/** Instrucciones de dos operandos donde el origen puede ser un dato de memoria. */
const BINARY = new Set(["MOV", "ADD", "ADC", "SUB", "SBB", "CMP", "AND", "OR", "XOR"]);

const isRegister = (operand: Operand | undefined, name: Register) =>
  !!operand?.isRegister() && operand.value === name;

/** Variable a la que accede un operando `[x]`, si es uno. */
const variableOf = (operand: Operand) =>
  operand.isDirectAddress() ? operand.value.labels()[0]?.value : undefined;

/** La instrucción que sigue usa la dirección recién cargada en `register`. */
function isPassedOn(
  register: Register,
  next: InstructionStatement | undefined,
  pointers: Set<string | undefined>,
): boolean {
  if (!next || !isRegister(next.operands[1], register)) return false;
  if (next.instruction === "OUT") return true;
  if (next.instruction !== "MOV") return false;
  const [out] = next.operands;
  const stored = variableOf(out);
  return isRegister(out, "BL") || (stored !== undefined && pointers.has(stored));
}

/**
 * Busca, en un programa NASM ya ensamblado, variables que probablemente se
 * escribieron sin corchetes por error: `MOV AL, x` es válido, pero copia la
 * dirección de `x` y no su valor.
 *
 * Usar la dirección a propósito también es común, así que no se avisa cuando
 * se ve para qué sirve: va a BL y el programa usa [BL] (o INT, que lee la
 * dirección de BL), o la instrucción siguiente la manda a un puerto, a BL o a
 * una variable que después se carga en BL.
 */
export function findMissingBrackets(
  instructions: InstructionStatement[],
  data: Data[],
): MissingBrackets[] {
  const variables = new Set(data.map(d => d.label));
  const usesPointer = instructions.some(
    i => i.instruction === "INT" || i.operands.some(o => o.isIndirectAddress()),
  );
  // Variables que guardan una dirección: el programa hace `MOV BL, [puntero]`
  const pointers = new Set(
    instructions
      .filter(i => i.instruction === "MOV" && isRegister(i.operands[0], "BL"))
      .map(i => variableOf(i.operands[1])),
  );
  const found: MissingBrackets[] = [];

  instructions.forEach((statement, index) => {
    if (!BINARY.has(statement.instruction)) return;
    const [out, src] = statement.operands;
    if (!src.isNumberExpression()) return;
    const variable = src.value.labels().find(l => l.isPlainValue && variables.has(l.value));
    if (!variable) return;

    if (out.isRegister()) {
      if ((out.value === "BL" || out.value === "BX") && usesPointer) return;
      if (isPassedOn(out.value, instructions[index + 1], pointers)) return;
    }

    found.push({ position: src.position, label: variable.value });
  });

  return found;
}
