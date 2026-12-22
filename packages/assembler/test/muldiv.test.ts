import { describe, expect, it } from "vitest";

import { assemble, type AssembleResultError } from "../src";

function bytesOf(line: string) {
  const result = assemble(`${line}\nHLT`);
  if (!result.success) throw new Error("No se pudo ensamblar");
  return Array.from(result.instructions[0].toBytes());
}

describe("MUL y DIV", () => {
  it("se codifican en un byte: MUL 1110 01Rx, DIV 1110 10Rx", () => {
    expect(bytesOf("MUL AL")).toEqual([0b1110_0100]);
    expect(bytesOf("MUL BL")).toEqual([0b1110_0101]);
    expect(bytesOf("MUL DL")).toEqual([0b1110_0111]);
    expect(bytesOf("DIV CL")).toEqual([0b1110_1010]);
  });

  it.each(["MUL 5", "DIV [BL]", "MUL AL, BL", "DIV AX"])(
    "rechaza %s: el operando tiene que ser un registro de 8 bits",
    source => {
      const result = assemble(`${source}\nHLT`);
      expect(result.success).toBe(false);
      const [error] = (result as AssembleResultError).errors;
      expect(["muldiv-expects-register", "expects-one-operand"]).toContain(error.code);
    },
  );

  it("con DIV el programa empieza después del vector de interrupciones", () => {
    const result = assemble("DIV BL\nHLT");
    if (!result.success) throw new Error("No se pudo ensamblar");
    expect(result.instructions[0].start.value).toBe(0x08);
  });
});
