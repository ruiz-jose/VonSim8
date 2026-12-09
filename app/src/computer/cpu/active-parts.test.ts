import { describe, expect, it } from "vitest";

import { activeParts } from "./active-parts";

const parts = (step: string | null) => [...activeParts(step)].sort();

describe("activeParts", () => {
  it("sin paso no atenúa nada", () => {
    expect(parts(null)).toEqual([]);
  });

  it("búsqueda: MAR ← IP", () => {
    expect(parts("MAR ← IP")).toEqual(["IP", "MAR"]);
  });

  it("lectura de memoria con incremento de IP (sin ALU)", () => {
    expect(parts("MBR ← read(Memoria[MAR]) | IP ← IP + 1")).toEqual(["IP", "MAR", "MBR"]);
  });

  it("operación de la ALU con registros", () => {
    expect(parts("AL ← AL ADD BL | update(FLAGS)")).toEqual(["AL", "ALU", "BL"]);
  });

  it("CMP usa la ALU", () => {
    expect(parts("AL CMP MBR | update(FLAGS)")).toEqual(["AL", "ALU", "MBR"]);
  });

  it("INC de un registro general usa la ALU, SP no", () => {
    expect(parts("CL ← CL + 1 | update(FLAGS)")).toEqual(["ALU", "CL"]);
    expect(parts("ri ← MBR | SP ← SP - 1")).toEqual(["MBR", "SP", "ri"]);
  });

  it("escritura en memoria", () => {
    expect(parts("write(Memoria[MAR]) ← MBR")).toEqual(["MAR", "MBR"]);
  });
});
