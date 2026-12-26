import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import { portStatus } from "./port-status";

const byte = (value: number) => Byte.fromUnsigned(value, 8);

describe("portStatus", () => {
  it("con CA = FFh entran las 8 llaves", () => {
    expect(portStatus(byte(0xff), byte(0x0f), "input")).toEqual({ connected: 8, blocked: false });
  });

  it("con CA = 00h no entra ninguna, y avisa solo si hay una llave en 1", () => {
    expect(portStatus(byte(0), byte(0), "input")).toEqual({ connected: 0, blocked: false });
    expect(portStatus(byte(0), byte(0x08), "input")).toEqual({ connected: 0, blocked: true });
  });

  it("con CB = 00h los 8 bits salen a las luces", () => {
    expect(portStatus(byte(0), byte(0xaa), "output")).toEqual({ connected: 8, blocked: false });
  });

  it("con configuración mixta avisa si se pierde un 1", () => {
    expect(portStatus(byte(0xf0), byte(0x0f), "output")).toEqual({ connected: 4, blocked: false });
    expect(portStatus(byte(0xf0), byte(0x1f), "output")).toEqual({ connected: 4, blocked: true });
  });
});
