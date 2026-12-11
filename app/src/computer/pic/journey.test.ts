import { MemoryAddress } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import type { SimulatorEvent } from "../shared/types";
import { describeStep, initialJourneyTracking, type Journey, trackJourneyEvent } from "./journey";

function run(events: SimulatorEvent[], IMR = 0xfe): Journey {
  let tracking = initialJourneyTracking(IMR);
  for (const event of events) tracking = trackJourneyEvent(tracking, event);
  return tracking.journey;
}

const ev = (e: object) => e as unknown as SimulatorEvent;
const reg = (register: string, value: number) =>
  ev({ type: "pic:register.update", register, value: Byte.fromUnsigned(value, 8) });
const start = (name: string) => ev({ type: "cpu:cycle.start", instruction: { name } });
const check = (intr: boolean, IF: boolean) => ev({ type: "cpu:int-check", intr, IF });
const write = (address: number, value: number) =>
  ev({
    type: "memory:write.ok",
    address: MemoryAddress.from(address),
    value: Byte.fromUnsigned(value, 8),
  });
const read = (address: number, value: number) =>
  ev({
    type: "memory:read.ok",
    address: MemoryAddress.from(address),
    value: Byte.fromUnsigned(value, 8),
  });

const request = [reg("IRR", 0x01), ev({ type: "pic:intr.on" })];
const accept = [
  check(true, true),
  ev({ type: "cpu:cycle.interrupt" }),
  ev({ type: "cpu:inta.on" }),
  reg("ISR", 0x01),
  reg("IRR", 0x00),
  ev({ type: "cpu:inta.off" }),
  ev({ type: "cpu:inta.on" }),
  ev({ type: "pic:int.send", number: Byte.fromUnsigned(3, 8) }),
  ev({ type: "cpu:inta.off" }),
  ev({ type: "pic:intr.off" }),
];
const save = [write(0xfe, 0x02), write(0xfd, 0x18)];
const vector = [read(3, 0x50), ev({ type: "cpu:cycle.end" })];
const eoi = [ev({ type: "pic:write", register: "EOI", value: Byte.fromUnsigned(0x20, 8) })];
const iret = [start("IRET"), ev({ type: "cpu:cycle.end" })];

describe("trackJourneyEvent", () => {
  it("empieza en espera", () => {
    expect(run([]).step).toBeNull();
  });

  it("reconoce el pedido y la línea", () => {
    const journey = run([reg("IRR", 0x01)]);
    expect(journey).toMatchObject({ step: "request", line: 0, masked: false });
  });

  it("avisa si la línea está bloqueada en IMR", () => {
    const journey = run([reg("IRR", 0x02)]);
    expect(journey).toMatchObject({ step: "request", line: 1, masked: true });
    expect(describeStep(journey)).toContain("bloqueada");
  });

  it("pasa a INTR y espera si IF = 0", () => {
    expect(run(request).step).toBe("intr");
    expect(run([...request, check(true, false)]).waitingIF).toBe(true);
  });

  it("sigue todo el recorrido hasta el IRET", () => {
    expect(run([...request, ...accept.slice(0, 5)]).step).toBe("inta");
    expect(run([...request, ...accept])).toMatchObject({ step: "id", id: 3 });
    expect(run([...request, ...accept, ...save]).step).toBe("stack");
    expect(run([...request, ...accept, ...save, vector[0]])).toMatchObject({
      step: "vector",
      target: 0x50,
    });
    expect(run([...request, ...accept, ...save, ...vector]).step).toBe("routine");
    expect(run([...request, ...accept, ...save, ...vector, ...eoi]).step).toBe("eoi");
    const done = run([...request, ...accept, ...save, ...vector, ...eoi, ...iret]);
    expect(done).toMatchObject({ step: "iret", done: true, noEOI: false });
  });

  it("no confunde la escritura de la rutina en memoria con el apilado", () => {
    const journey = run([...request, ...accept, ...save, ...vector, write(0x40, 1)]);
    expect(journey.step).toBe("routine");
  });

  it("avisa si la rutina vuelve sin EOI", () => {
    const journey = run([...request, ...accept, ...save, ...vector, ...iret]);
    expect(journey.noEOI).toBe(true);
    expect(describeStep(journey)).toContain("EOI");
  });

  it("anota un pedido que llega mientras se atiende otro", () => {
    const journey = run([...request, ...accept, ...save, ...vector, reg("IRR", 0x01)]);
    expect(journey).toMatchObject({ step: "routine", queued: 0 });
  });

  it("vuelve a empezar con el pedido siguiente", () => {
    const first = [...request, ...accept, ...save, ...vector, ...eoi, ...iret];
    expect(run([...first, ...request])).toMatchObject({ step: "intr", done: false, id: null });
  });

  it("empieza en INTR cuando se desbloquea una línea que ya pedía", () => {
    const journey = run([reg("IRR", 0x02), reg("IMR", 0xfc), ev({ type: "pic:intr.on" })]);
    expect(journey).toMatchObject({ step: "intr", line: 1, masked: false });
  });
});
