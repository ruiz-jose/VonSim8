import { describe, expect, it } from "vitest";

import { cpuRegisterAnchor } from "./bus-values";

describe("cpuRegisterAnchor", () => {
  it("apunta al valor del registro destino", () => {
    expect(cpuRegisterAnchor("AL")).toBe("cpu.AL");
    expect(cpuRegisterAnchor("BL.l")).toBe("cpu.BL");
    expect(cpuRegisterAnchor("MBR top")).toBe("cpu.MBR");
    expect(cpuRegisterAnchor("MBR bottom")).toBe("cpu.MBR");
    expect(cpuRegisterAnchor("IR")).toBe("cpu.IR");
  });

  it("no tiene destino en las entradas y salida de la ALU", () => {
    expect(cpuRegisterAnchor("left end")).toBeNull();
    expect(cpuRegisterAnchor("right")).toBeNull();
    expect(cpuRegisterAnchor("result start")).toBeNull();
  });
});
