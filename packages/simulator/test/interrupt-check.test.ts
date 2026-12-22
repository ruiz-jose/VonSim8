import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator } from "../src";

function intChecks(source: string, pic: boolean) {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: false, screen: false, pic, pio: null, handshake: null },
    data: "clean",
  });
  const cpu = simulator.startCPU();
  const types: string[] = [];
  const checks: { intr: boolean; IF: boolean }[] = [];
  for (let i = 0; i < 10_000; i++) {
    const step = cpu.next();
    if (step.done) break;
    if (!step.value) continue;
    types.push(step.value.type);
    if (step.value.type === "cpu:int-check")
      checks.push({ intr: step.value.intr, IF: step.value.IF });
  }
  return { types, checks };
}

// Al final de la ejecución de cada instrucción la CPU se fija si hay una
// interrupción pendiente (Stallings). El simulador lo informa para mostrarlo.
describe("chequeo de interrupción", () => {
  it("se informa una vez por instrucción, antes del fin del ciclo", () => {
    const { types, checks } = intChecks("MOV AL, 1\nADD AL, 2\nHLT", false);
    expect(checks).toEqual([
      { intr: false, IF: true },
      { intr: false, IF: true },
    ]);
    const ends = types.flatMap((t, i) => (t === "cpu:cycle.end" ? [i] : []));
    // Las dos primeras instrucciones terminan con el chequeo; HLT no lo hace
    expect(types[ends[0] - 1]).toBe("cpu:int-check");
    expect(types[ends[1] - 1]).toBe("cpu:int-check");
    expect(types[ends[2] - 1]).not.toBe("cpu:int-check");
  });

  it("informa IF = 0 después de CLI", () => {
    const { checks } = intChecks("CLI\nHLT", true);
    expect(checks).toEqual([{ intr: false, IF: false }]);
  });
});
