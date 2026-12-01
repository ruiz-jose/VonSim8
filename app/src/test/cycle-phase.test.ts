import { describe, expect, it } from "vitest";

import { phaseOfCpu, phaseOfStage, phaseText } from "@/computer/cpu/cycle-phase";

describe("cycle-phase: solo dos fases (búsqueda y ejecución)", () => {
  it("la captación se muestra como Búsqueda", () => {
    expect(phaseOfStage("Captación")).toEqual({ phase: "Búsqueda" });
    expect(phaseText(phaseOfCpu("fetching"))).toBe("Búsqueda");
  });

  it("operandos y escritura son partes de la Ejecución", () => {
    expect(phaseOfStage("Obtención de operandos").phase).toBe("Ejecución");
    expect(phaseOfStage("Escritura").phase).toBe("Ejecución");
    expect(phaseText(phaseOfCpu("fetching-operands"))).toBe("Ejecución · obtiene operandos");
    expect(phaseText(phaseOfCpu("writeback"))).toBe("Ejecución · guarda resultado");
    expect(phaseText(phaseOfCpu("executing"))).toBe("Ejecución");
  });

  it("nunca muestra una fase de decodificación", () => {
    const phases = ["fetching", "fetching-operands", "executing", "writeback"].map(p =>
      phaseText(phaseOfCpu(p)),
    );
    expect(phases.join(" ")).not.toMatch(/decodific/i);
  });

  it("interrupciones y estados desconocidos", () => {
    expect(phaseOfStage("Interrupción").phase).toBe("Interrupción");
    expect(phaseText(phaseOfCpu("stopped"))).toBe("");
  });
});
