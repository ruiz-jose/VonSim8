import { describe, expect, it } from "vitest";

import { aluBits, aluDecimal, aluNote, aluResult, aluRoles } from "@/computer/cpu/alu-format";

describe("cuentas de la ALU", () => {
  it("MUL muestra el producto de 16 bits", () => {
    const s = { operation: "MUL", left: 0x20, right: 0x10, result: 0x00, resultHigh: 0x02 };
    expect(aluResult(s)).toBe("0200");
    expect(aluDecimal(s)).toBe("32 × 16 = 512");
    expect(aluNote(s, "MUL")).toBeNull();
  });

  it("DIV muestra el cociente y dónde queda el resto", () => {
    const s = { operation: "DIV", left: 17, right: 5, result: 3, resultHigh: 2 };
    expect(aluResult(s)).toBe("03");
    expect(aluDecimal(s)).toBe("17 ÷ 5 = 3");
    expect(aluNote(s, "DIV")).toBe("resto 02 → DL");
  });

  it("si la cuenta no entra en 8 bits muestra el valor verdadero y lo aclara", () => {
    const sum = { operation: "ADD", left: 255, right: 2, result: 1 };
    expect(aluResult(sum)).toBe("01");
    expect(aluDecimal(sum)).toBe("255 + 2 = 257");
    expect(aluNote(sum, "ADD")).toBe("no entra en 8 bits");

    const difference = { operation: "SUB", left: 3, right: 5, result: 0xfe };
    expect(aluDecimal(difference)).toBe("3 − 5 = −2");
    expect(aluNote(difference, "SUB")).toBe("da negativo");
    expect(aluNote(difference, "CMP")).toBe("no se guarda");
  });

  it("las operaciones lógicas se muestran en bits", () => {
    const s = { operation: "AND", left: 0x0f, right: 0x35, result: 0x05 };
    expect(aluDecimal(s)).toBeNull();
    expect(aluBits(s)).toEqual(["0000 1111", "0011 0101", "0000 0101"]);
    expect(aluBits({ operation: "NOT", left: 0x0f, right: 0, result: 0xf0 })).toEqual([
      "0000 1111",
      "1111 0000",
    ]);
  });
});

describe("de dónde salen los datos de la ALU y a dónde va el resultado", () => {
  it.each([
    ["ADD", ["AL", "BL"], "AL", "BL", "AL"],
    ["ADD", ["CL", "05h"], "CL", "MBR", "CL"],
    ["SUB", ["DL", "[20h]"], "DL", "MBR", "DL"],
    ["ADD", ["[20h]", "BL"], "MBR", "BL", "MBR"],
    ["ADD", ["[20h]", "05h"], "MBR", "id", "MBR"],
    ["ADD", ["[BL]", "05h"], "MBR", "id", "MBR"],
    ["CMP", ["AL", "BL"], "AL", "BL", null],
    ["INC", ["CL"], "CL", "1", "CL"],
    ["NOT", ["[BL]"], "MBR", null, "MBR"],
    ["MUL", ["CL"], "AL", "CL", "AL"],
  ])("%s %s", (name, operands, left, right, destination) => {
    expect(aluRoles(name, operands)).toEqual({ name, left, right, destination });
  });

  it("MOV no usa la ALU", () => {
    expect(aluRoles("MOV", ["AL", "BL"])).toBeNull();
  });
});
