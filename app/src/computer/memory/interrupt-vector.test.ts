import { describe, expect, it } from "vitest";

import { describeVectorEntry, systemRoutineKindAt, vectorEntry } from "./interrupt-vector";

const noLabels = () => null;

describe("vectorEntry", () => {
  it("reconoce las rutinas del sistema por la dirección a la que apunta", () => {
    expect(vectorEntry(5, 0xb0, noLabels).kind).toBe("end");
    expect(vectorEntry(6, 0xc0, noLabels).kind).toBe("keyboard");
    expect(vectorEntry(7, 0xd0, noLabels).kind).toBe("screen");
  });

  it("usa la etiqueta del código para las rutinas del programa", () => {
    const entry = vectorEntry(2, 0x40, address => (address === 0x40 ? "atenderPress" : null));
    expect(entry.kind).toBe("user");
    expect(describeVectorEntry(entry)).toBe('INT 2 → 40h: rutina "atenderPress"');
  });

  it("marca como libres las entradas en cero", () => {
    expect(vectorEntry(0, 0, noLabels).kind).toBe("empty");
    expect(vectorEntry(3, 0x55, noLabels).kind).toBe("unknown");
  });

  it("explica a qué rutina del sistema apunta la entrada", () => {
    expect(describeVectorEntry(vectorEntry(7, 0xd0, noLabels))).toBe(
      "INT 7 → D0h: mostrar en pantalla",
    );
  });
});

describe("systemRoutineKindAt", () => {
  it("devuelve la rutina a la que pertenece cada dirección", () => {
    expect(systemRoutineKindAt(0xb0)).toBe("end");
    expect(systemRoutineKindAt(0xc5)).toBe("keyboard");
    expect(systemRoutineKindAt(0xe4)).toBe("screen");
    expect(systemRoutineKindAt(0xe5)).toBeNull();
  });
});
