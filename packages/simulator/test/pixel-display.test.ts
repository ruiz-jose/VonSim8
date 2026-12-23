import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator, type SimulatorEvent } from "../src";

function run(source: string, connected = true) {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: {
      keyboard: false,
      screen: false,
      pic: false,
      pio: null,
      handshake: null,
      pixelDisplay: connected,
    },
    data: "clean",
  });
  const events: SimulatorEvent[] = [];
  const cpu = simulator.startCPU();
  for (let i = 0; i < 10_000; i++) {
    const next = cpu.next();
    if (next.done) break;
    events.push(next.value);
  }
  return { state: simulator.getComputerState(), events };
}

describe("pantalla de píxeles (70h–78h)", () => {
  it("cada puerto es una fila, y los extremos no se confunden con el color", () => {
    const { state } = run("MOV AL, 81h\nOUT 70h, AL\nMOV AL, 3Ch\nOUT 77h, AL\nHLT");
    expect(state.io.pixelDisplay?.rows).toEqual([0x81, 0, 0, 0, 0, 0, 0, 0x3c]);
    expect(state.io.pixelDisplay?.color).toBe(1);
  });

  it("el color se aplica solo a las filas que se escriben después", () => {
    const { state } = run(
      "MOV AL, 0FFh\nOUT 70h, AL\nMOV AL, 4\nOUT 78h, AL\nMOV AL, 0FFh\nOUT 71h, AL\nHLT",
    );
    expect(state.io.pixelDisplay?.rowColors.slice(0, 2)).toEqual([1, 4]);
    expect(state.io.pixelDisplay?.color).toBe(4);
  });

  it("se puede recorrer con OUT DL, AL y leer con IN", () => {
    const { state } = run(
      "MOV DL, 70h\nMOV AL, 5\nfila: OUT DL, AL\nADD DL, 1\nCMP DL, 78h\nJNZ fila\nMOV AL, 0\nIN AL, 77h\nHLT",
    );
    expect(state.io.pixelDisplay?.rows).toEqual(Array(8).fill(5));
    expect(state.cpu.AX & 0xff).toBe(5);
  });

  it("79h queda afuera, y sin la pantalla conectada los puertos dan error", () => {
    const failed = (events: SimulatorEvent[]) => events.some(e => e.type === "bus:io.error");
    expect(failed(run("OUT 79h, AL\nHLT").events)).toBe(true);
    expect(failed(run("OUT 70h, AL\nHLT", false).events)).toBe(true);
  });
});
