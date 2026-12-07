import { MemoryAddress } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import type { SimulatorEvent } from "../shared/types";
import { stackSourceFromRegister, type StackTracking, trackStackEvent } from "./stack-origin";

const start: StackTracking = { marFromSP: false, mbrSource: null };

function run(events: SimulatorEvent[]) {
  let tracking = start;
  const writes: { address: number; source: string }[] = [];
  for (const event of events) {
    const result = trackStackEvent(tracking, event);
    tracking = result.tracking;
    if (result.write) writes.push(result.write);
  }
  return writes;
}

const write = (address: number) =>
  ({
    type: "memory:write.ok",
    address: MemoryAddress.from(address),
    value: Byte.fromUnsigned(0, 8),
  }) as SimulatorEvent;

describe("trackStackEvent", () => {
  it("anota el registro de un PUSH", () => {
    const writes = run([
      { type: "cpu:mbr.set", register: "BL" } as SimulatorEvent,
      { type: "cpu:mar.set", register: "SP" } as SimulatorEvent,
      write(0xfe),
    ]);
    expect(writes).toEqual([{ address: 0xfe, source: "BL" }]);
  });

  it("anota FLAGS e IP en una interrupción", () => {
    const writes = run([
      { type: "cpu:mbr.set", register: "FLAGS.l" } as SimulatorEvent,
      { type: "cpu:mar.set", register: "SP" } as SimulatorEvent,
      write(0xfe),
      { type: "cpu:mbr.set", register: "IP.l" } as SimulatorEvent,
      { type: "cpu:mar.set", register: "SP" } as SimulatorEvent,
      write(0xfd),
    ]);
    expect(writes).toEqual([
      { address: 0xfe, source: "FLAGS" },
      { address: 0xfd, source: "IP" },
    ]);
  });

  it("ignora escrituras que no usan SP como dirección", () => {
    const writes = run([
      { type: "cpu:mbr.set", register: "AL" } as SimulatorEvent,
      { type: "cpu:mar.set", register: "ri" } as SimulatorEvent,
      write(0x80),
    ]);
    expect(writes).toEqual([]);
  });
});

describe("stackSourceFromRegister", () => {
  it("usa el nombre del registro sin la parte baja", () => {
    expect(stackSourceFromRegister("IP.l")).toBe("IP");
    expect(stackSourceFromRegister("FLAGS.l")).toBe("FLAGS");
    expect(stackSourceFromRegister("CL")).toBe("CL");
    expect(stackSourceFromRegister("id.l")).toBe("otro");
  });
});
