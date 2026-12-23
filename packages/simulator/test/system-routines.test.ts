import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator } from "../src";
import { systemRoutines } from "../src/system-routines";

function memoryOf(source: string): number[] {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: true, screen: true, pic: false, pio: null, handshake: null },
    data: "clean",
  });
  return simulator.getComputerState().memory as number[];
}

const isEmpty = (memory: number[], from: number, to: number) =>
  memory.slice(from, to + 1).every(byte => byte === 0);

// Direcciones: vector 06h/07h, rutina de teclado C0h–CBh, rutina de pantalla D0h–E6h
describe("rutinas del sistema en memoria", () => {
  it("con INT 6 carga solo la de teclado", () => {
    const memory = memoryOf("MOV BL, 50h\nINT 6\nHLT");
    expect(memory[6]).toBe(0xc0);
    expect(memory[7]).toBe(0);
    expect(memory[0xc0]).toBe(0xe4);
    expect(isEmpty(memory, 0xd0, 0xe6)).toBe(true);
  });

  it("con INT 7 carga solo la de pantalla", () => {
    const memory = memoryOf("MOV BL, 50h\nMOV AL, 1\nINT 7\nHLT");
    expect(memory[6]).toBe(0);
    expect(memory[7]).toBe(0xd0);
    expect(isEmpty(memory, 0xc0, 0xcb)).toBe(true);
    expect(memory[0xd0]).toBe(0xe7);
  });

  it("con las dos carga las dos, también si el número es una constante", () => {
    const memory = memoryOf("TECLA EQU 6\nMOV BL, 50h\nINT TECLA\nINT 7\nHLT");
    expect(memory[6]).toBe(0xc0);
    expect(memory[7]).toBe(0xd0);
  });

  it.each([6, 7] as const)("los bytes de INT %i son los de su código fuente", number => {
    const routine = assemble(`${systemRoutines[number]}\nhlt`);
    if (!routine.success) throw new Error("No se pudo ensamblar");
    const memory = memoryOf("INT 6\nINT 7\nHLT");
    for (const instruction of routine.instructions.slice(0, -1)) {
      const start = instruction.start.value;
      expect(memory.slice(start, start + instruction.length)).toEqual([...instruction.toBytes()]);
    }
  });

  it("INT 7 muestra el texto sin pisar su propia rutina con la memoria de video", () => {
    const text = "Hola, arquitectura!!";
    const program = assemble(
      `MOV BL, OFFSET texto\nMOV AL, ${text.length}\nINT 7\nHLT\ntexto DB "${text}"`,
    );
    if (!program.success) throw new Error("No se pudo ensamblar");
    const simulator = new Simulator();
    simulator.loadProgram({
      program,
      devices: { keyboard: true, screen: true, pic: false, pio: null, handshake: null },
      data: "clean",
    });

    let shown = "";
    let last = "";
    for (const event of simulator.startCPU()) {
      if (!event) continue;
      last = event.type;
      if (event.type === "screen:send-char") shown += String.fromCharCode(event.char.unsigned);
      expect(event.type).not.toBe("memory:write.warning");
      if (event.type === "cpu:halt" || event.type === "cpu:error") break;
    }
    expect(shown).toBe(text);
    expect(last).toBe("cpu:halt");
  });

  it("con otra interrupción no carga ninguna", () => {
    const memory = memoryOf("INT 3\nHLT");
    expect(isEmpty(memory, 6, 7)).toBe(true);
    expect(isEmpty(memory, 0xc0, 0xe6)).toBe(true);
  });
});
