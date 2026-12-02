import { describe, expect, it } from "vitest";

import { describeInterruptCheck, interruptTaken } from "@/computer/cpu/interrupt-check";

describe("chequeo de interrupción", () => {
  it("se atiende solo con INTR = 1 e IF = 1", () => {
    expect(interruptTaken({ intr: true, IF: true })).toBe(true);
    expect(interruptTaken({ intr: true, IF: false })).toBe(false);
    expect(interruptTaken({ intr: false, IF: true })).toBe(false);
  });

  it("sin pedido sigue con la próxima búsqueda", () => {
    const text = describeInterruptCheck({ intr: false, IF: true });
    expect(text.answer).toBe("No");
    expect(text.reason).toContain("INTR = 0");
    expect(text.next).toContain("próxima instrucción");
  });

  it("con IF = 0 explica por qué no se atiende el pedido", () => {
    const text = describeInterruptCheck({ intr: true, IF: false });
    expect(text.answer).toBe("No");
    expect(text.reason).toContain("IF = 0");
  });

  it("cuando se atiende, salta a la rutina", () => {
    const text = describeInterruptCheck({ intr: true, IF: true });
    expect(text.answer).toBe("Sí");
    expect(text.next).toContain("rutina");
  });
});
