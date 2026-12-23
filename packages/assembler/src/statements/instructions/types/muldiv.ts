import type { Position } from "@vonsim/common/position";

import { AssemblerError } from "../../../error";
import type { ByteRegister } from "../../../types";
import { registerToBits } from "../encoding";
import type { Operand } from "../operands";
import { InstructionStatement } from "../statement";

type MulDivInstructionName = "MUL" | "DIV";

/** Registros que acepta MUL/DIV: los cuatro registros de 8 bits de VonSim8. */
const ALLOWED: readonly ByteRegister[] = ["AL", "BL", "CL", "DL"];

/**
 * MulDivInstruction:
 * - MUL reg: DL:AL ← AL × reg (el resultado ocupa 16 bits: DL es la parte alta)
 * - DIV reg: AL ← cociente de AL ÷ reg, DL ← resto. Si reg vale 0, se dispara
 *   la excepción de división por cero (INT 0).
 *
 * Para que sean fáciles de enseñar, el único operando es un registro de 8 bits
 * (AL, BL, CL o DL). AL y DL se usan de forma implícita.
 *
 * Codificación (1 byte):
 * - MUL: `1101 10Rx`
 * - DIV: `1101 11Rx`
 *
 * ---
 * This class is: MUTABLE
 */
export class MulDivInstruction extends InstructionStatement {
  #register: ByteRegister | null = null;

  constructor(
    readonly instruction: MulDivInstructionName,
    operands: Operand[],
    label: string | null,
    position: Position,
  ) {
    super(operands, label, position);
  }

  readonly length = 1;

  toBytes(): Uint8Array {
    const base = this.instruction === "MUL" ? 0b1101_1000 : 0b1101_1100;
    return new Uint8Array([base | (registerToBits(this.register) & 0b11)]);
  }

  /** El registro que multiplica o divide a AL. */
  get register(): ByteRegister {
    if (!this.#register) throw new Error("Instruction not validated");
    return this.#register;
  }

  toJSON() {
    return {
      ...super.toJSON(),
      ...(this.#register
        ? { mode: "reg", size: 8, reg: this.#register }
        : { operands: this.operands.map(o => o.toJSON()) }),
    };
  }

  validate() {
    if (this.#register) throw new Error("Instruction already validated");

    if (this.operands.length !== 1) {
      throw new AssemblerError("expects-one-operand").at(this);
    }

    const operand = this.operands[0];
    if (!operand.isRegister() || !ALLOWED.includes(operand.value as ByteRegister)) {
      throw new AssemblerError("muldiv-expects-register").at(operand);
    }

    this.#register = operand.value as ByteRegister;
  }

  evaluateExpressions() {
    if (!this.#register) throw new Error("Instruction not validated");
    // MUL y DIV no tienen expresiones para evaluar.
  }
}
