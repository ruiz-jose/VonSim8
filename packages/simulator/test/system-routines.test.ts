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

// Direcciones: vector 06h/07h, rutina de teclado C0h–CBh, rutina de pantalla D0h–E1h
describe("rutinas del sistema en memoria", () => {
  it("con INT 6 carga solo la de teclado", () => {
    const memory = memoryOf("MOV BL, 50h\nINT 6\nHLT");
    expect(memory[6]).toBe(0xc0);
    expect(memory[7]).toBe(0);
    expect(memory[0xc0]).toBe(0xe4);
    expect(isEmpty(memory, 0xd0, 0xe1)).toBe(true);
  });

  it("con INT 7 carga solo la de pantalla", () => {
    const memory = memoryOf("MOV BL, 50h\nMOV AL, 1\nINT 7\nHLT");
    expect(memory[6]).toBe(0);
    expect(memory[7]).toBe(0xd0);
    expect(isEmpty(memory, 0xc0, 0xcb)).toBe(true);
    expect(memory[0xd0]).toBe(0xe6);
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

  /** Ejecuta el programa y devuelve lo que pasó en la pantalla y cómo quedó la CPU. */
  function run(source: string) {
    const program = assemble(source);
    if (!program.success) throw new Error("No se pudo ensamblar");
    const simulator = new Simulator();
    simulator.loadProgram({
      program,
      devices: { keyboard: true, screen: true, pic: false, pio: null, handshake: null },
      data: "clean",
    });
    const memoryBefore = simulator.getComputerState().memory as number[];
    const sent: number[] = [];
    let last = "";
    for (const event of simulator.startCPU()) {
      if (!event) continue;
      last = event.type;
      if (event.type === "screen:write") sent.push(event.value.unsigned);
      expect(event.type).not.toBe("memory:write.warning");
      if (event.type === "cpu:halt" || event.type === "cpu:error") break;
    }
    expect(last).toBe("cpu:halt");
    return { sent, memoryBefore, state: simulator.getComputerState() as any };
  }

  it("INT 7 envía los caracteres de a uno al puerto de la pantalla, sin copiarlos en memoria", () => {
    // Más largo que los 19 caracteres que entraban cuando se copiaba en memoria
    const text = "Hola, arquitectura de computadoras!";
    const { sent, memoryBefore, state } = run(
      `MOV BL, OFFSET texto\nMOV AL, ${text.length}\nINT 7\nHLT\ntexto DB "${text}"`,
    );
    expect(String.fromCharCode(...sent)).toBe(text);
    expect(state.io.screen).toEqual({ port: "!".charCodeAt(0), output: text });
    // Solo cambia la pila (FLAGS, IP y CL)
    expect(state.memory.slice(0, 0xfc)).toEqual(memoryBefore.slice(0, 0xfc));
  });

  it("INT 7 deja los registros igual que siempre: BL avanza, AL en 0, CL y DL intactos", () => {
    const { state } = run(
      'MOV CL, 11h\nMOV DL, 22h\nMOV BL, OFFSET texto\nMOV AL, 2\nINT 7\nINT 7\nHLT\ntexto DB "Ho"',
    );
    const low = (register: string) => state.cpu[register] & 0xff;
    const start = state.memory.lastIndexOf("H".charCodeAt(0));
    expect(low("AX")).toBe(0);
    expect(low("BX")).toBe(start + 2);
    expect(low("CX")).toBe(0x11);
    expect(low("DX")).toBe(0x22);
    expect(state.io.screen.output).toBe("Ho");
  });

  it("se puede escribir en la pantalla sin INT 7, con OUT, y leer lo último que se envió", () => {
    const { state } = run(
      "MOV AL, 48h\nOUT 52h, AL\nMOV AL, 10\nOUT 52h, AL\nMOV AL, 0\nIN AL, 52h\nHLT",
    );
    expect(state.io.screen.output).toBe("H\n");
    expect(state.cpu.AX & 0xff).toBe(10);
  });

  it("con otra interrupción no carga ninguna", () => {
    const memory = memoryOf("INT 3\nHLT");
    expect(isEmpty(memory, 6, 7)).toBe(true);
    expect(isEmpty(memory, 0xc0, 0xe1)).toBe(true);
  });
});
