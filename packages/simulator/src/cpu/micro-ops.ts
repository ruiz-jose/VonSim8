import type { Byte, ByteSize } from "@vonsim/common/byte";

import type { SimulatorError } from "../error";
import type { ByteRegister, InstructionMetadata, WordRegister } from "./types";

/**
 * All events that can be emitted by the CPU.
 */
export type CPUMicroOperation =
  | { type: "cpu:cycle.start"; instruction: InstructionMetadata } // Start of a cycle, implicit phase "fetch and decode"
  // Once there is enough information to know what an instruction will do.
  | {
      type: "cpu:cycle.update";
      phase: "decoded";
      next: "fetch-operands" | "execute" | "writeback" | "halting";
    }
  | { type: "cpu:cycle.update"; phase: "execute" } // Start "execute" phase. Not necesary when "next" is "execute"
  | { type: "cpu:cycle.update"; phase: "writeback" } // Start "writeback" phase. Not necesary when "next" is "writeback"
  // Interrupt check at the end of the execute phase: is INTR active, and is IF set?
  | { type: "cpu:int-check"; intr: boolean; IF: boolean }
  | { type: "cpu:cycle.interrupt" }
  // The CPU itself raises an interrupt (an exception), like DIV by zero → INT 0
  | { type: "cpu:exception"; number: Byte<8>; reason: "divide-by-zero" }
  | { type: "cpu:cycle.end" } // End of a cycle
  | {
      type: "cpu:alu.execute";
      operation: string;
      size: ByteSize;
      result: Byte<16>;
      flags: Byte<16>;
    }
  | { type: "cpu:decode" }
  | { type: "cpu:mar.set"; register: "IP" | "SP" | "ri" }
  | { type: "cpu:mbr.get"; register: ByteRegister }
  | { type: "cpu:mbr.set"; register: ByteRegister }
  | { type: "cpu:register.copy"; size: 8; src: ByteRegister; dest: ByteRegister }
  | { type: "cpu:register.copy"; size: 16; src: WordRegister; dest: WordRegister }
  | { type: "cpu:register.update"; size: 8; register: ByteRegister; value: Byte<8> }
  | { type: "cpu:register.update"; size: 16; register: WordRegister; value: Byte<16> }
  | { type: "cpu:register.buscopy"; src: ByteRegister; dest: ByteRegister; size: 8 }
  | { type: "cpu:rd.on" }
  | { type: "cpu:wr.on" }
  | { type: "cpu:iom.on" }
  | { type: "cpu:inta.on" }
  | { type: "cpu:inta.off" }
  | { type: `cpu:int.${6 | 7}` }
  | { type: "cpu:error"; error: SimulatorError<any> }
  | { type: "cpu:halt" };
