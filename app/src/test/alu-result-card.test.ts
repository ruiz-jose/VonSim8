import { describe, expect, it } from "vitest";

import { aluDecimal, aluExpression, aluParts, aluResult } from "@/computer/cpu/AluResultCard";

describe("tarjeta de la ALU con MUL y DIV", () => {
  it("MUL muestra el producto de 16 bits y dónde queda cada parte", () => {
    const s = { operation: "MUL", left: 0x20, right: 0x10, result: 0x00, resultHigh: 0x02 };
    expect(aluExpression(s)).toBe("20 × 10");
    expect(aluResult(s)).toBe("0200");
    expect(aluParts(s)).toBe("DL=02 AL=00");
    expect(aluDecimal(s)).toBe("32 × 16 = 512");
  });

  it("DIV muestra el cociente y el resto", () => {
    const s = { operation: "DIV", left: 17, right: 5, result: 3, resultHigh: 2 };
    expect(aluExpression(s)).toBe("11 ÷ 05");
    expect(aluResult(s)).toBe("03");
    expect(aluParts(s)).toBe("resto DL=02");
    expect(aluDecimal(s)).toBe("17 ÷ 5 = 3, resto 2");
  });

  it("las demás operaciones no cambian", () => {
    const s = { operation: "ADD", left: 3, right: 2, result: 5 };
    expect(aluResult(s)).toBe("05");
    expect(aluParts(s)).toBeNull();
    expect(aluDecimal(s)).toBe("3 + 2 = 5");
  });
});
