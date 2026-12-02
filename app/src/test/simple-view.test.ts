import { describe, expect, it } from "vitest";

import { describeExtras, joinSpanish } from "@/computer/simple-view";

const none = {
  pic: false,
  keyboardAndScreen: false,
  switchesAndLeds: false,
  printer: false,
};

describe("vista simple", () => {
  it("no agrega nada a un programa que solo usa CPU y memoria", () => {
    expect(describeExtras(none)).toEqual([]);
  });

  it("nombra lo que el programa agrega", () => {
    expect(describeExtras({ ...none, pic: true })).toEqual(["PIC", "Timer y reloj"]);
    expect(describeExtras({ ...none, keyboardAndScreen: true })).toEqual(["teclado y pantalla"]);
  });

  it("une la lista en castellano", () => {
    expect(joinSpanish([])).toBe("");
    expect(joinSpanish(["PIC"])).toBe("PIC");
    expect(joinSpanish(["FLAGS", "PIC"])).toBe("FLAGS y PIC");
    expect(joinSpanish(["FLAGS", "PIC", "Timer"])).toBe("FLAGS, PIC y Timer");
  });
});
