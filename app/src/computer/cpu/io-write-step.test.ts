import { describe, expect, it } from "vitest";

import { explainStep } from "./cycle-explanations";
import { summarizeInstruction } from "./instruction-summary";

const step = (cycle: number, action: string) =>
  ({ cycle, stage: "Escritura", action, instruction: "OUT 52h, AL" }) as any;

describe("paso de E/S de IN y OUT", () => {
  it("explica el envío al puerto, sin nombrar la memoria", () => {
    const ctx = { stage: "Escritura", instruction: "OUT" } as any;
    expect(explainStep("write(E/S[MAR]) ← MBR", ctx)).toMatch(/puerto/);
    expect(explainStep("MBR ← AL", ctx)).toMatch(/enviarlo al puerto/);
  });

  it("explica la lectura de un puerto y la cuenta como entrada", () => {
    const ctx = { stage: "Lectura", instruction: "IN" } as any;
    expect(explainStep("MBR ← read(E/S[MAR])", ctx)).toMatch(/puerto/);
    expect(summarizeInstruction([step(7, "MBR ← read(E/S[MAR])")])).toMatchObject({
      ioReads: 1,
      memoryReads: 0,
    });
  });

  it("cuenta como escritura de E/S y no de memoria", () => {
    const summary = summarizeInstruction([step(7, "MBR ← AL"), step(8, "write(E/S[MAR]) ← MBR")]);
    expect(summary).toMatchObject({ ioWrites: 1, memoryWrites: 0 });
  });
});
