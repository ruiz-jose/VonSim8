import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import {
  describeExtras,
  detectProgramNeeds,
  joinSpanish,
  usesIOPort,
} from "@/computer/simple-view";

const none = {
  pic: false,
  timer: false,
  keyboard: false,
  screen: false,
  switchesAndLeds: false,
  printer: false,
  trafficLight: false,
  sevenSegment: false,
  pixelDisplay: false,
  dma: false,
};

describe("vista simple", () => {
  it("no agrega nada a un programa que solo usa CPU y memoria", () => {
    expect(describeExtras(none)).toEqual([]);
  });

  it("nombra lo que el programa agrega", () => {
    expect(describeExtras({ ...none, pic: true, timer: true })).toEqual(["PIC", "Timer y reloj"]);
    expect(describeExtras({ ...none, pic: true, dma: true })).toEqual(["PIC", "DMA"]);
    expect(describeExtras({ ...none, keyboard: true })).toEqual(["teclado"]);
    expect(describeExtras({ ...none, screen: true })).toEqual(["pantalla"]);
    expect(describeExtras({ ...none, trafficLight: true, sevenSegment: true })).toEqual([
      "semáforo",
      "display de 7 segmentos",
    ]);
  });

  it("detecta el puerto que usa el programa, también con EQU", () => {
    const program = assemble("SEM EQU 50h\nMOV AL, 1\nOUT SEM, AL\nIN AL, 51h\nHLT");
    if (!program.success) throw new Error("No se pudo ensamblar");
    expect(usesIOPort(program.instructions, 0x50)).toBe(true);
    expect(usesIOPort(program.instructions, 0x51)).toBe(true);
    expect(usesIOPort(program.instructions, 0x31)).toBe(false);
  });

  it("con OUT DL, AL toma los puertos que se cargan en DL", () => {
    const needs = (source: string) => {
      const program = assemble(source);
      if (!program.success) throw new Error("No se pudo ensamblar");
      return detectProgramNeeds(program.instructions);
    };
    expect(needs("FILA0 EQU 70h\nMOV DL, FILA0\nOUT DL, AL\nHLT").pixelDisplay).toBe(true);
    expect(needs("MOV DL, 70h\nHLT").pixelDisplay).toBe(false);
    expect(needs("OUT 78h, AL\nHLT").pixelDisplay).toBe(true);
  });

  it("muestra la pantalla con INT 7 o si el programa le escribe con OUT", () => {
    const screen = (source: string) => {
      const program = assemble(source);
      if (!program.success) throw new Error("No se pudo ensamblar");
      return detectProgramNeeds(program.instructions).screen;
    };
    expect(screen("INT 7\nHLT")).toBe(true);
    expect(screen("OUT 52h, AL\nHLT")).toBe(true);
    expect(screen("INT 6\nHLT")).toBe(false);
  });

  it("muestra el teclado con INT 6, si el programa lee su puerto o si usa IRQ1", () => {
    const keyboard = (source: string) => {
      const program = assemble(source);
      if (!program.success) throw new Error("No se pudo ensamblar");
      return detectProgramNeeds(program.instructions).keyboard;
    };
    expect(keyboard("INT 6\nHLT")).toBe(true);
    expect(keyboard("IN AL, 53h\nHLT")).toBe(true);
    expect(keyboard("OUT 25h, AL\nHLT")).toBe(true);
    expect(keyboard("INT 7\nHLT")).toBe(false);
  });

  it("une la lista en castellano", () => {
    expect(joinSpanish([])).toBe("");
    expect(joinSpanish(["PIC"])).toBe("PIC");
    expect(joinSpanish(["FLAGS", "PIC"])).toBe("FLAGS y PIC");
    expect(joinSpanish(["FLAGS", "PIC", "Timer"])).toBe("FLAGS, PIC y Timer");
  });
});
