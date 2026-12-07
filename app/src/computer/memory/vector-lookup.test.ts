import { MemoryAddress } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import type { SimulatorEvent } from "../shared/types";
import { initialVectorTracking, trackVectorEvent, type VectorLookup } from "./vector-lookup";

function run(events: SimulatorEvent[]) {
  let tracking = initialVectorTracking;
  let lookup: VectorLookup | null = null;
  for (const event of events) {
    const result = trackVectorEvent(tracking, event);
    tracking = result.tracking;
    if (result.lookup !== undefined) lookup = result.lookup;
  }
  return lookup;
}

const start = (name: string) =>
  ({ type: "cpu:cycle.start", instruction: { name } }) as unknown as SimulatorEvent;
const marRi = { type: "cpu:mar.set", register: "ri" } as SimulatorEvent;
const read = (address: number, value: number) =>
  ({
    type: "memory:read.ok",
    address: MemoryAddress.from(address),
    value: Byte.fromUnsigned(value, 8),
  }) as SimulatorEvent;

describe("trackVectorEvent", () => {
  it("marca la entrada leída por INT", () => {
    expect(run([start("INT"), marRi, read(2, 0x1a)])).toEqual({ entry: 2, target: 0x1a });
  });

  it("marca la entrada leída al atender una interrupción del PIC", () => {
    expect(
      run([start("MOV"), { type: "cpu:cycle.interrupt" } as SimulatorEvent, marRi, read(3, 0x40)]),
    ).toEqual({ entry: 3, target: 0x40 });
  });

  it("no marca un MOV que lee con [BL] en el vector", () => {
    expect(run([start("MOV"), marRi, read(2, 0x1a)])).toBeNull();
  });

  it("apaga la marca al empezar la instrucción siguiente", () => {
    expect(run([start("INT"), marRi, read(2, 0x1a), start("MOV")])).toBeNull();
  });
});
