import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { Simulator, type SimulatorEvent } from "../src";

function run(source: string, devices: { pic?: boolean; dma?: boolean }) {
  const program = assemble(source);
  if (!program.success) throw new Error(JSON.stringify(program.errors.map(e => e.message)));
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    devices: { keyboard: false, screen: false, pic: false, pio: null, handshake: null, ...devices },
    data: "clean",
  });
  const events: SimulatorEvent[] = [];
  const cpu = simulator.startCPU();
  for (let i = 0; i < 20_000; i++) {
    const next = cpu.next();
    if (next.done) break;
    events.push(next.value);
  }
  return { state: simulator.getComputerState(), events };
}

/** Copia 3 bytes de "origen" a "destino" y espera hasta que CTRL bit 0 vuelve a 0. */
const copy = (ctrl: string) => `
origen db 1, 2, 3
destino db 0, 0, 0
  mov al, offset origen
  out 60h, al
  mov al, offset destino
  out 61h, al
  mov al, 3
  out 62h, al
  mov al, ${ctrl}
  out 63h, al
espera: in al, 63h
  and al, 1
  jnz espera
  hlt
`;

/** Dirección de "destino" en memoria (los datos van después del código). */
function destino(state: { memory: number[] }) {
  const at = state.memory.findIndex((_, i, m) => m[i] === 1 && m[i + 1] === 2 && m[i + 2] === 3);
  return state.memory.slice(at + 3, at + 6);
}

/** Instrucciones (por nombre) y transferencias del DMA, en orden. */
function timeline(events: SimulatorEvent[]) {
  return events
    .filter(e => e.type === "cpu:cycle.start" || e.type === "dma:mem.write.ok")
    .map(e => (e.type === "cpu:cycle.start" ? e.instruction.name : "DMA"));
}

describe("DMA (60h–63h)", () => {
  it("copia un bloque de memoria sin que la CPU mueva los bytes", () => {
    const { state, events } = run(copy("1"), { dma: true });
    expect(destino(state)).toEqual([1, 2, 3]);
    expect(state.io.dma).toMatchObject({ CONT: 0, CTRL: 0 });
    expect(events).toContainEqual({ type: "bus:io.selected", chip: "dma" });
  });

  it("en robo de ciclo copia un byte al final de cada instrucción", () => {
    const { events } = run(copy("1"), { dma: true });
    const t = timeline(events);
    const start = t.indexOf("DMA");
    expect(t.slice(start - 1, start + 6)).toEqual(["OUT", "DMA", "IN", "DMA", "AND", "DMA", "JNZ"]);
  });

  it("en ráfaga copia todos los bytes juntos", () => {
    const { state, events } = run(copy("11b"), { dma: true });
    expect(destino(state)).toEqual([1, 2, 3]);
    const t = timeline(events);
    const start = t.indexOf("DMA");
    expect(t.slice(start - 1, start + 4)).toEqual(["OUT", "DMA", "DMA", "DMA", "IN"]);
    // Un solo pedido de bus para los tres bytes
    expect(events.filter(e => e.type === "dma:hold.on")).toHaveLength(1);
  });

  it("pide el bus (HOLD), la CPU lo cede (HLDA) y después lo devuelve", () => {
    const { events } = run(copy("1"), { dma: true });
    const types = events.map(e => e.type);
    const hold = types.indexOf("dma:hold.on");
    expect(types.slice(hold, hold + 2)).toEqual(["dma:hold.on", "dma:hlda.on"]);
    expect(types.indexOf("dma:release")).toBeGreaterThan(types.indexOf("dma:mem.write.ok"));
  });

  it("al terminar pide una interrupción por IRQ3 del PIC", () => {
    const { state, events } = run(
      `
      listo db 0
      mov al, 11110111b
      out 21h, al
      mov al, 3
      out 27h, al
      mov bl, 3
      mov [bl], fin
      mov al, 90h
      out 60h, al
      mov al, 0A0h
      out 61h, al
      mov al, 2
      out 62h, al
      mov al, 1
      out 63h, al
espera: cmp listo, 0
      jz espera
      hlt
      org 50h
fin:  mov listo, 1
      mov al, 20h
      out 20h, al
      iret
    `,
      { pic: true, dma: true },
    );
    expect(events.some(e => e.type === "dma:done")).toBe(true);
    expect(events.some(e => e.type === "cpu:cycle.interrupt")).toBe(true);
    expect(state.io.dma?.CTRL).toBe(0);
  });

  it("si CONT es 0, termina enseguida sin pedir el bus", () => {
    const { events } = run("mov al, 1\nout 63h, al\nhlt", { dma: true });
    expect(events.some(e => e.type === "dma:done")).toBe(true);
    expect(events.some(e => e.type === "dma:hold.on")).toBe(false);
  });

  it("sin el DMA conectado, sus puertos dan error", () => {
    const { events } = run("mov al, 1\nout 63h, al\nhlt", {});
    expect(events.some(e => e.type === "bus:io.error")).toBe(true);
  });
});
