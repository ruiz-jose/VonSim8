import { describe, expect, it } from "vitest";

import { vectorRoutineStyles } from "@/computer/memory/interrupt-vector";

import { kindColors } from "./kind-colors";

describe("kindColors", () => {
  it("usa un color distinto para cada tipo de contenido", () => {
    const dots = Object.values(kindColors).map(k => k.dot.split("-")[1]);
    expect(new Set(dots).size).toBe(dots.length);
  });

  it("pinta el vector y las rutinas de teclado y pantalla con el color de E/S", () => {
    expect(vectorRoutineStyles.keyboard.border).toBe(kindColors.io.border);
    expect(vectorRoutineStyles.screen.border).toBe(kindColors.io.border);
  });
});
