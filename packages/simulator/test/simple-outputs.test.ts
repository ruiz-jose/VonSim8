import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator, type SimulatorEvent } from "../src";

function run(source: string, devices: { trafficLight?: boolean; sevenSegment?: boolean }) {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: false, screen: false, pic: false, pio: null, handshake: null, ...devices },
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

describe("semáforo (50h) y display de 7 segmentos (51h)", () => {
  it("OUT 50h enciende las luces del semáforo al instante", () => {
    const { state, events } = run("MOV AL, 4\nOUT 50h, AL\nHLT", { trafficLight: true });
    expect(state.io.trafficLight).toBe(4);
    expect(events).toContainEqual({ type: "bus:io.selected", chip: "trafficLight" });
    expect(events.some(e => e.type === "trafficLight:update")).toBe(true);
  });

  it("OUT 51h prende los segmentos y IN 51h devuelve lo último escrito", () => {
    const { state } = run("MOV AL, 5Bh\nOUT 51h, AL\nMOV AL, 0\nIN AL, 51h\nHLT", {
      sevenSegment: true,
    });
    expect(state.io.sevenSegment).toBe(0x5b);
    expect(state.cpu.AX & 0xff).toBe(0x5b);
  });

  it("sin el dispositivo conectado, el puerto da error", () => {
    const { events } = run("MOV AL, 1\nOUT 50h, AL\nHLT", {});
    expect(events.some(e => e.type === "bus:io.error")).toBe(true);
  });
});
