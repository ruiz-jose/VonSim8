import { assemble, type AssembleResultSuccess } from "@vonsim/assembler";
import { systemRoutines } from "@vonsim/simulator";

import { instructionText, originalCodeLabel } from "./instruction-text";
import type { ProgramAddress } from "./state";

type Statements = AssembleResultSuccess["instructions"];

/**
 * Rótulos de las celdas de programa: la instrucción en su primer byte y, en
 * los bytes siguientes, los operandos que no son registros (dirección o valor
 * inmediato), en orden y tal como están escritos en `code`.
 */
export function programAddressesFrom(instructions: Statements, code: string): ProgramAddress[] {
  return instructions
    .filter(instruction => instruction.type === "instruction")
    .flatMap(instruction => {
      const entries: ProgramAddress[] = [
        {
          address: instruction.start.value,
          name: instructionText(code, instruction.position) || instruction.instruction,
          length: instruction.length.toString().trim(),
          mnemonic: instruction.instruction,
          codeLabel: originalCodeLabel(code, instruction.label, instruction.position),
        },
      ];

      instruction.operands
        .filter(
          operand => operand.type === "number-expression" || operand.type === "direct-address",
        )
        .slice(0, instruction.length - 1)
        .forEach((operand, index) => {
          entries.push({
            address: instruction.start.value + 1 + index,
            name: instructionText(code, operand.position),
            length: "",
          });
        });

      return entries;
    });
}

/**
 * Rótulos de las rutinas del sistema (INT 6 y 7). El simulador las carga en
 * memoria cuando el programa tiene alguna instrucción INT, así que también se
 * rotulan para que se vea, por ejemplo, la rutina de pantalla desde D0h.
 */
export function systemRoutineAddresses(instructions: Statements): ProgramAddress[] {
  const hasINT = instructions.some(
    instruction => instruction.type === "instruction" && instruction.instruction === "INT",
  );
  if (!hasINT) return [];

  return Object.values(systemRoutines).flatMap(code => {
    const result = assemble(code);
    return result.success
      ? programAddressesFrom(result.instructions, code).map(entry => ({ ...entry, system: true }))
      : [];
  });
}
