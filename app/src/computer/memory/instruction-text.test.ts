import { describe, expect, it } from "vitest";

import { instructionText, originalCodeLabel } from "./instruction-text";

describe("instructionText", () => {
  it("devuelve la instrucción como la escribió el alumno, sin espacios de más", () => {
    const code = "  MOV   AL,  x ; comentario";
    const start = code.indexOf("MOV");
    const end = code.indexOf("x") + 1;
    expect(instructionText(code, { start, end })).toBe("MOV AL, x");
  });
});

describe("originalCodeLabel", () => {
  it("respeta mayúsculas y minúsculas del código", () => {
    const code = "x DB 1\nbucle: ADD AL, BL";
    expect(originalCodeLabel(code, "BUCLE", { start: code.indexOf("ADD") })).toBe("bucle");
  });

  it("encuentra la etiqueta en una línea anterior", () => {
    const code = "Fin:\n  HLT";
    expect(originalCodeLabel(code, "FIN", { start: code.indexOf("HLT") })).toBe("Fin");
  });

  it("devuelve null si la instrucción no tiene etiqueta", () => {
    expect(originalCodeLabel("HLT", null, { start: 0 })).toBeNull();
  });
});
