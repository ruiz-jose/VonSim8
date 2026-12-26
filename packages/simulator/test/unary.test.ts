import { assemble } from "@vonsim/assembler";
import { expect, it } from "vitest";

import { Simulator } from "../src";

// INC, DEC, NEG, NOT y las lógicas comparten bytes: cada una tiene que seguir
// haciendo su operación.
it("INC, DEC, NEG, NOT y AND se ejecutan bien aunque compartan código", () => {
  const program = assemble(`
    x DB 9
    MOV AL, 5
    INC AL                 ; 06h
    NEG AL                 ; FAh
    NOT AL                 ; 05h
    DEC AL                 ; 04h
    AND AL, 0Ch            ; 04h
    INC x                  ; 0Ah
    MOV BL, OFFSET x
    DEC BYTE PTR [BL]      ; 09h
    NOT x                  ; F6h
    MOV CL, x
    HLT
  `);
  if (!program.success) throw new Error("No se pudo ensamblar");

  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    data: "clean",
    devices: { keyboard: false, screen: false, pic: false, pio: null, handshake: null },
  });
  const copied: Record<string, number> = {};
  for (const event of simulator.startCPU()) {
    if (event?.type === "cpu:halt") {
      const { AX, CX } = simulator.getComputerState().cpu as unknown as Record<string, number>;
      copied.AL = AX & 0xff;
      copied.CL = CX & 0xff;
    }
  }
  expect(copied).toEqual({ AL: 0x04, CL: 0xf6 });
});
