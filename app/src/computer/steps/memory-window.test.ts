import { describe, expect, it } from "vitest";

import type { CycleMessage } from "@/computer/cpu/state";

import { memoryFocus, memoryRows } from "./memory-window";

const step = (action: string, marAddress: number, instruction = "MOV AL, [07]"): CycleMessage => ({
  cycle: 1,
  stage: "Ejecución",
  action,
  marAddress,
  instruction,
});

describe("memoryFocus", () => {
  it("sin pasos no hay celda", () => {
    expect(memoryFocus([])).toBeNull();
  });

  it("es la celda que lee o escribe el último paso de memoria", () => {
    const messages = [step("MBR ← read(Memoria[MAR])", 7), step("AL ← MBR", 7)];
    expect(memoryFocus(messages)).toBe(7);
  });

  it("apunta a la celda desde que la dirección llega al MAR", () => {
    expect(memoryFocus([step("MAR ← IP", 1), step("MAR ← MBR", 7)])).toBe(7);
  });

  it("no confunde un puerto de E/S con una celda", () => {
    const out = "OUT 50, AL";
    const messages = [step("MAR ← IP", 3, out), step("MAR ← MBR", 0x50, out)];
    expect(memoryFocus(messages)).toBe(3);
  });
});

describe("memoryRows", () => {
  it("muestra la fila de la celda y las vecinas", () => {
    expect(memoryRows(0x10, 0x10)).toEqual([1, 2, 3]);
  });

  it("no se sale de los bordes", () => {
    expect(memoryRows(0, 0)).toEqual([0, 1, 2]);
    expect(memoryRows(0xff, 0xff)).toEqual([29, 30, 31]);
  });

  it("agrega la fila de IP si está lejos", () => {
    expect(memoryRows(0xff, 2)).toEqual([0, 29, 30, 31]);
  });
});
