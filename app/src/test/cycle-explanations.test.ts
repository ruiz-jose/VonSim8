import { describe, expect, it } from "vitest";

import { describeLiveEvent, explainStep, resolveStage } from "@/computer/cpu/cycle-explanations";

describe("resolveStage", () => {
  it("usa la fase real de la CPU para los pasos marcados como Ejecución", () => {
    expect(resolveStage("Ejecución", "fetching-operands")).toBe("Obtención de operandos");
    expect(resolveStage("Ejecución", "fetching-operands-completed")).toBe("Obtención de operandos");
    expect(resolveStage("Ejecución", "writeback")).toBe("Escritura");
    expect(resolveStage("Ejecución", "executing")).toBe("Ejecución");
  });

  it("leer el byte siguiente de la instrucción es obtener un operando", () => {
    expect(resolveStage("Ejecución", "writeback", "MAR ← IP")).toBe("Obtención de operandos");
    expect(resolveStage("Ejecución", "writeback", "MBR ← read(Memoria[MAR]) | IP ← IP + 1")).toBe(
      "Obtención de operandos",
    );
    expect(resolveStage("Ejecución", "writeback", "AL ← MBR")).toBe("Escritura");
  });

  it("no cambia Captación ni Interrupción", () => {
    expect(resolveStage("Captación", "executing")).toBe("Captación");
    expect(resolveStage("Interrupción", "writeback")).toBe("Interrupción");
  });
});

describe("explainStep", () => {
  it("explica la captación", () => {
    expect(explainStep("MAR ← IP", { stage: "Captación" })).toMatch(/próxima instrucción/);
    expect(explainStep("IR ← MBR", { stage: "Captación" })).toMatch(/decodificador/);
  });

  it("explica un paso compuesto uniendo las frases", () => {
    const text = explainStep("MBR ← read(Memoria[MAR]) | IP ← IP + 1", { stage: "Captación" });
    expect(text).toMatch(/llega a MBR/);
    expect(text).toMatch(/IP avanza/);
  });

  it("nombra la variable cuando MAR apunta a una", () => {
    const text = explainStep("MBR ← read(Memoria[MAR])", {
      stage: "Obtención de operandos",
      marLabel: "x",
    });
    expect(text).toMatch(/la variable x/);
  });

  it("explica operaciones de la ALU", () => {
    expect(explainStep("AL ADD MBR ; update(FLAGS)", { stage: "Ejecución" })).toMatch(
      /ALU hace ADD entre AL y MBR.*flags/,
    );
    expect(explainStep("AL ← AL ADD MBR; update(FLAGS)", { stage: "Ejecución" })).toMatch(
      /ALU hace ADD entre AL y MBR, y el resultado queda en AL\. Los flags/,
    );
    expect(explainStep("AL CMP BL", { stage: "Ejecución" })).toMatch(/compara/);
  });

  it("explica copias entre registros", () => {
    expect(explainStep("AL ← MBR", { stage: "Ejecución" })).toMatch(/se copia a AL/);
    expect(explainStep("MBR ← AL", { stage: "Escritura" })).toMatch(/AL se copia a MBR/);
  });

  it("devuelve null si no reconoce la notación", () => {
    expect(explainStep("algo raro", { stage: "Ejecución" })).toBeNull();
  });
});

describe("describeLiveEvent", () => {
  it("describe los eventos animados de la CPU", () => {
    expect(describeLiveEvent({ type: "cpu:mar.set", register: "IP" })).toBe("Copiando IP a MAR");
    expect(describeLiveEvent({ type: "cpu:mbr.get", register: "IR" })).toBe("Copiando MBR a IR");
    expect(describeLiveEvent({ type: "cpu:register.copy", src: "ri.l", dest: "IP.l" })).toBe(
      "Copiando ri a IP",
    );
  });

  it("ignora eventos sin animación propia", () => {
    expect(describeLiveEvent({ type: "cpu:cycle.end" })).toBeNull();
  });
});

describe("explainStep en IN y OUT con puerto fijo", () => {
  it("el paso 6 lleva el número de puerto del MBR al MAR", () => {
    for (const instruction of ["IN", "OUT"]) {
      expect(explainStep("MAR ← MBR", { stage: "Ejecución", instruction })).toContain(
        "número de puerto",
      );
    }
    expect(explainStep("MAR ← MBR", { stage: "Ejecución", instruction: "MOV" })).toContain(
      "dirección de memoria",
    );
  });
});

describe("explainStep en INT, CALL, RET e IRET", () => {
  it("explica la lectura del vector de interrupciones en INT", () => {
    const ctx = { stage: "Ejecución", instruction: "INT", marAddress: 2 };
    expect(explainStep("MAR ← ri", ctx)).toContain("vector de interrupciones");
    expect(explainStep("MBR ← read(Memoria[MAR])", ctx)).toContain("entrada 2 del vector");
    expect(explainStep("IP ← MBR", ctx)).toContain("primera de la rutina");
  });

  it("explica que CALL guarda la dirección de retorno", () => {
    expect(
      explainStep("MBR ← IP | SP ← SP - 1", { stage: "Ejecución", instruction: "CALL" }),
    ).toContain("dirección de retorno");
  });

  it("explica que RET recupera la dirección de retorno", () => {
    expect(explainStep("IP ← MBR", { stage: "Ejecución", instruction: "RET" })).toContain(
      "dirección de retorno",
    );
  });

  it("no cambia la lectura de un MOV con [BL] en el vector", () => {
    expect(
      explainStep("MBR ← read(Memoria[MAR])", {
        stage: "Ejecución",
        instruction: "MOV",
        marAddress: 2,
      }),
    ).not.toContain("vector");
  });
});
