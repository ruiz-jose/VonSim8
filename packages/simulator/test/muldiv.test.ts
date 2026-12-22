import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator } from "../src";

function run(source: string) {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: false, screen: false, pic: false, pio: null, handshake: null },
    data: "clean",
  });
  const cpu = simulator.startCPU();
  const types: string[] = [];
  for (let i = 0; i < 10_000; i++) {
    const step = cpu.next();
    if (step.done) break;
    if (step.value) types.push(step.value.type);
  }
  const state = simulator.getComputerState();
  const reg = (name: "AX" | "BX" | "CX" | "DX") => (state.cpu as any)[name] as number;
  return {
    types,
    AL: reg("AX") & 0xff,
    DL: reg("DX") & 0xff,
    BL: reg("BX") & 0xff,
    CL: reg("CX") & 0xff,
    flags: (state.cpu as any).FLAGS as number,
  };
}

describe("MUL", () => {
  it("guarda el producto de 16 bits en DL (alta) y AL (baja)", () => {
    const r = run("MOV AL, 20h\nMOV BL, 10h\nMUL BL\nHLT");
    expect(r.DL).toBe(0x02);
    expect(r.AL).toBe(0x00);
    // CF (bit 1) y OF (bit 2) en 1: el resultado no entró en AL
    expect(r.flags & 0b110).toBe(0b110);
  });

  it("si el producto entra en AL, DL queda en 0 y CF = OF = 0", () => {
    const r = run("MOV AL, 3\nMOV CL, 4\nMUL CL\nHLT");
    expect(r.AL).toBe(12);
    expect(r.DL).toBe(0);
    expect(r.flags & 0b110).toBe(0);
  });
});

describe("DIV", () => {
  it("deja el cociente en AL y el resto en DL", () => {
    const r = run("MOV AL, 17\nMOV BL, 5\nDIV BL\nHLT");
    expect(r.AL).toBe(3);
    expect(r.DL).toBe(2);
  });

  it("dividir por cero dispara la interrupción 0 y vuelve con IRET", () => {
    const r = run(
      [
        "        MOV BL, 0",
        "        MOV [BL], error   ; vector[0] = rutina de error",
        "        MOV AL, 9",
        "        DIV BL",
        "        HLT",
        "error:  MOV CL, 0EEh",
        "        IRET",
      ].join("\n"),
    );
    expect(r.types).toContain("cpu:exception");
    // La rutina corrió (CL = EEh), AL no cambió y el programa siguió hasta HLT
    expect(r.CL).toBe(0xee);
    expect(r.AL).toBe(9);
    expect(r.types.filter(t => t === "cpu:halt")).toHaveLength(1);
  });
});
