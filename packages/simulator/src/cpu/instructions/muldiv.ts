import { Byte } from "@vonsim/common/byte";

import type { Computer } from "../../computer";
import type { EventGenerator } from "../../events";
import { Instruction } from "../instruction";

/**
 * MUL y DIV, con un registro de 8 bits como único operando.
 *
 * - `MUL reg`: DL:AL ← AL × reg. El producto ocupa 16 bits, así que no entra
 *   en un solo registro: la parte alta queda en DL y la baja en AL. CF y OF se
 *   ponen en 1 si DL ≠ 0 (el resultado no entró en AL). ZF y SF no cambian.
 * - `DIV reg`: AL ← AL ÷ reg (cociente) y DL ← resto. No cambia los flags.
 *   Si reg vale 0 la ALU no puede dividir y la CPU dispara la excepción de
 *   división por cero: la interrupción 0, igual que `INT 0`.
 *
 * ---
 * This class is: IMMUTABLE
 */
export class MulDivInstruction extends Instruction<"MUL" | "DIV"> {
  get register() {
    return this.statement.register;
  }

  *execute(computer: Computer): EventGenerator<boolean> {
    yield {
      type: "cpu:cycle.start",
      instruction: {
        name: this.name,
        position: this.position,
        operands: [this.register],
        willUse: {},
      },
    };

    yield* super.consumeInstruction(computer, "IR");
    yield { type: "cpu:decode" };
    yield { type: "cpu:cycle.update", phase: "decoded", next: "execute" };

    // Operandos a la ALU: AL siempre es el primero (implícito)
    yield* computer.cpu.copyByteRegister("AL", "left.l");
    yield* computer.cpu.copyByteRegister(this.register, "right.l");

    yield { type: "cpu:cycle.update", phase: "execute" };

    const left = computer.cpu.getRegister("left.l");
    const right = computer.cpu.getRegister("right.l");

    if (this.name === "DIV" && right.isZero()) {
      // No se puede dividir por cero: excepción → interrupción 0
      const number = Byte.zero(8);
      yield { type: "cpu:exception", number, reason: "divide-by-zero" };
      yield { type: "cpu:cycle.interrupt" };
      yield* computer.cpu.updateByteRegister("ri.l", number);
      return yield* computer.cpu.startInterrupt(number);
    }

    let result: Byte<16>;
    if (this.name === "MUL") {
      result = Byte.fromUnsigned(left.unsigned * right.unsigned, 16);
      const overflow = !result.high.isZero();
      yield* computer.cpu.aluExecute("MUL", result, { CF: overflow, OF: overflow });
    } else {
      const quotient = Math.floor(left.unsigned / right.unsigned);
      const remainder = left.unsigned % right.unsigned;
      // Parte baja: cociente, parte alta: resto
      result = Byte.fromUnsigned(remainder * 256 + quotient, 16);
      yield* computer.cpu.aluExecute("DIV", result, {});
    }

    yield { type: "cpu:cycle.update", phase: "writeback" };

    // El resultado ocupa dos registros: AL (parte baja) y DL (parte alta)
    yield* computer.cpu.copyByteRegister("result.l", "AL");
    yield* computer.cpu.copyByteRegister("result.h", "DL");

    return true;
  }
}
