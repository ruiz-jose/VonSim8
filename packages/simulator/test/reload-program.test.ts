import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator } from "../src";

const devices = { keyboard: false, screen: false, pic: false, pio: null, handshake: null };

function load(simulator: Simulator, source: string, data: "clean" | "randomize" | "unchanged") {
  const program = assemble(source);
  if (!program.success) throw new Error("No se pudo ensamblar");
  simulator.loadProgram({ program, devices, data });
}

function runToEnd(simulator: Simulator) {
  const cpu = simulator.startCPU();
  for (let i = 0; i < 10_000 && !cpu.next().done; i++);
}

// "Retroceder un paso" vuelve a cargar el programa y lo repite hasta el paso anterior:
// para eso, la recarga tiene que empezar exactamente desde los mismos datos.
describe("Simulator.reloadProgram", () => {
  const source = `
    x DB 5
    MOV AL, x
    ADD AL, 1
    MOV x, AL
    HLT
  `;

  it("vuelve a los datos iniciales después de ejecutar", () => {
    const simulator = new Simulator();
    load(simulator, source, "clean");
    const initial = simulator.getComputerState();

    runToEnd(simulator);
    expect(simulator.getComputerState()).not.toEqual(initial);

    simulator.reloadProgram();
    expect(simulator.getComputerState()).toEqual(initial);
  });

  it("conserva los datos aleatorios con los que se cargó", () => {
    const simulator = new Simulator();
    load(simulator, source, "randomize");
    const initial = simulator.getComputerState();

    runToEnd(simulator);
    simulator.reloadProgram();
    expect(simulator.getComputerState()).toEqual(initial);
  });

  it("conserva los datos heredados de la ejecución anterior", () => {
    const simulator = new Simulator();
    load(simulator, source, "clean");
    runToEnd(simulator); // x = 6
    load(simulator, source, "unchanged");
    const initial = simulator.getComputerState();

    runToEnd(simulator);
    simulator.reloadProgram();
    expect(simulator.getComputerState()).toEqual(initial);

    // Y se puede repetir: la segunda ejecución da el mismo resultado que la primera
    runToEnd(simulator);
    const afterFirstReplay = simulator.getComputerState();
    simulator.reloadProgram();
    runToEnd(simulator);
    expect(simulator.getComputerState()).toEqual(afterFirstReplay);
  });
});
