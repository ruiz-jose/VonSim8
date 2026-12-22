import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { describeExtras, joinSpanish, usesIOPort } from "@/computer/simple-view";

const none = {
  pic: false,
  timer: false,
  keyboard: false,
  screen: false,
  switchesAndLeds: false,
  printer: false,
  trafficLight: false,
  sevenSegment: false,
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

  it("une la lista en castellano", () => {
    expect(joinSpanish([])).toBe("");
    expect(joinSpanish(["PIC"])).toBe("PIC");
    expect(joinSpanish(["FLAGS", "PIC"])).toBe("FLAGS y PIC");
    expect(joinSpanish(["FLAGS", "PIC", "Timer"])).toBe("FLAGS, PIC y Timer");
  });
});
