import { describe, expect, it } from "vitest";

import { describeExtras, joinSpanish, usesFlagInstructions } from "@/computer/simple-view";

const none = {
  flags: false,
  pic: false,
  keyboardAndScreen: false,
  switchesAndLeds: false,
  printer: false,
};

describe("vista simple", () => {
  it("muestra FLAGS con sumas, restas o instrucciones que leen las banderas", () => {
    expect(usesFlagInstructions(["MOV", "HLT"])).toBe(false);
    expect(usesFlagInstructions(["MOV", "ADD", "HLT"])).toBe(true);
    expect(usesFlagInstructions(["DEC"])).toBe(true);
    expect(usesFlagInstructions(["MOV", "SUB", "JZ", "HLT"])).toBe(true);
    expect(usesFlagInstructions(["CMP", "HLT"])).toBe(true);
    // JMP no depende de las banderas
    expect(usesFlagInstructions(["JMP"])).toBe(false);
  });

  it("no agrega nada a un programa que solo usa CPU y memoria", () => {
    expect(describeExtras(none)).toEqual([]);
  });

  it("nombra lo que el programa agrega", () => {
    expect(describeExtras({ ...none, pic: true, flags: true })).toEqual([
      "FLAGS",
      "PIC",
      "Timer y reloj",
    ]);
    expect(describeExtras({ ...none, keyboardAndScreen: true })).toEqual(["teclado y pantalla"]);
  });

  it("une la lista en castellano", () => {
    expect(joinSpanish([])).toBe("");
    expect(joinSpanish(["PIC"])).toBe("PIC");
    expect(joinSpanish(["FLAGS", "PIC"])).toBe("FLAGS y PIC");
    expect(joinSpanish(["FLAGS", "PIC", "Timer"])).toBe("FLAGS, PIC y Timer");
  });
});
