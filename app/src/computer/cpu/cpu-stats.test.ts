import { describe, expect, it } from "vitest";

import { cpuStats, formatDecimal } from "./cpu-stats";
import type { CycleMessage } from "./state";

const steps = (instruction: string, execute: number, interrupt = 0): CycleMessage[] =>
  [
    ...Array<string>(3).fill("Captación"),
    ...Array<string>(execute).fill("Ejecución"),
    ...Array<string>(interrupt).fill("Interrupción"),
  ].map((stage, i) => ({ cycle: i + 1, stage, action: `paso ${i}`, instruction }));

describe("cpuStats", () => {
  it("sin pasos no hay CPI", () => {
    expect(cpuStats([], false)).toMatchObject({ instructions: [], current: null, cpi: null });
  });

  it("suma los ciclos de cada fase y calcula el CPI", () => {
    const stats = cpuStats([...steps("MOV AL, 00h", 3), ...steps("DEC CL", 1)], true);
    expect(stats).toMatchObject({ cycles: 10, fetch: 6, execute: 4, interrupt: 0, cpi: 5 });
    expect(stats.instructions.map(i => i.total)).toEqual([6, 4]);
  });

  it("la instrucción a medio hacer no entra en las cuentas", () => {
    const stats = cpuStats([...steps("DEC CL", 1), ...steps("MOV AL, 00h", 1)], false);
    expect(stats).toMatchObject({ cycles: 4, cpi: 4 });
    expect(stats.current).toMatchObject({ instruction: "MOV AL, 00h", total: 4, order: 2 });
  });

  it("cuenta aparte los ciclos de interrupción", () => {
    const stats = cpuStats(steps("DIV BL", 0, 9), true);
    expect(stats).toMatchObject({ cycles: 12, fetch: 3, execute: 0, interrupt: 9 });
  });
});

it("formatDecimal usa coma y no agrega ceros", () => {
  expect(formatDecimal(5.5)).toBe("5,5");
  expect(formatDecimal(6)).toBe("6");
  expect(formatDecimal(16 / 3)).toBe("5,33");
});
