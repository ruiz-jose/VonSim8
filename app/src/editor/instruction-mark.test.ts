import { assemble } from "@vonsim/assembler";
import { Simulator } from "@vonsim/simulator";
import { describe, expect, it } from "vitest";

import { instructionMark } from "./instruction-mark";

/** Ejecuta el programa y devuelve las líneas marcadas, sin repetir las seguidas. */
function markedLines(source: string) {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: true, screen: true, pic: false, pio: null, handshake: null },
    data: "clean",
  });
  const lines: string[] = [];
  for (const event of simulator.startCPU()) {
    if (event?.type !== "cpu:cycle.start") continue;
    const { position, routine } = instructionMark(event.instruction);
    const line = source.slice(0, position).split("\n").length;
    const text = routine ? `${line} (INT ${routine.int})` : `${line}`;
    if (lines.at(-1) !== text) lines.push(text);
    if (lines.length > 50) break;
  }
  return lines;
}

const at = (start: number) => ({ start, end: start + 1 }) as any;

describe("instructionMark", () => {
  it("deja marcada la línea INT 7 mientras corre la rutina de pantalla", () => {
    const source = '; hola\n; mundo\ntexto DB "Ho"\nMOV BL, OFFSET texto\nMOV AL, 2\nINT 7\nHLT';
    expect(markedLines(source)).toEqual(["4", "5", "6", "6 (INT 7)", "7"]);
  });

  it("vuelve a la línea INT si una rutina del programa interrumpe a la del sistema", () => {
    const routine = { int: 6, start: 0xc0, isFirst: false };
    instructionMark({ position: at(40) });
    instructionMark({ position: at(1), systemRoutine: { ...routine, isFirst: true } });
    expect(instructionMark({ position: at(90) })).toEqual({ position: 90, routine: null });
    expect(instructionMark({ position: at(5), systemRoutine: routine }).position).toBe(40);
  });
});
