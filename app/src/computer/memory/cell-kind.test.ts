import { describe, expect, it } from "vitest";

import { hasBridge, layoutCells } from "./cell-kind";

const base = { programAddresses: [], dataAddresses: [], showInterruptVector: false, sp: null };

describe("layoutCells", () => {
  it("une los bytes de una misma instrucción y separa las instrucciones", () => {
    const cells = layoutCells({
      ...base,
      programAddresses: [
        { address: 0, name: "MOV AL, x", length: "2", mnemonic: "MOV" },
        { address: 1, name: "x", length: "" },
        { address: 2, name: "HLT", length: "1", mnemonic: "HLT" },
      ],
    });
    expect(cells.slice(0, 4).map(c => c.kind)).toEqual(["code", "code", "code", null]);
    expect(cells.slice(0, 3).map(c => c.joinedAfter)).toEqual([true, false, false]);
    expect(cells.slice(0, 3).map(c => c.joinedBefore)).toEqual([false, true, false]);
  });

  it("numera los bytes de una variable de varios bytes", () => {
    const cells = layoutCells({
      ...base,
      dataAddresses: [
        { address: 14, label: "cadena" },
        { address: 15, label: null },
        { address: 16, label: null },
        { address: 17, label: "y" },
      ],
    });
    expect(cells.slice(14, 18).map(c => c.dataOffset)).toEqual([0, 1, 2, 0]);
    expect(cells.slice(14, 18).map(c => [c.start, c.size])).toEqual([
      [14, 3],
      [14, 3],
      [14, 3],
      [17, 1],
    ]);
    expect(cells[17].joinedBefore).toBe(false);
    // Al pasar de fila la variable sigue, pero no se dibuja el puente
    expect(hasBridge(14, cells[14])).toBe(true);
    expect(hasBridge(15, cells[15])).toBe(false);
  });

  it("usa el color de E/S para el vector y las rutinas del sistema", () => {
    const cells = layoutCells({
      ...base,
      showInterruptVector: true,
      programAddresses: [
        { address: 8, name: "HLT", length: "1", mnemonic: "HLT" },
        { address: 0xc0, name: "PUSH AX", length: "1", mnemonic: "PUSH", system: true },
      ],
    });
    expect([cells[0].kind, cells[8].kind, cells[0xc0].kind]).toEqual(["io", "code", "io"]);
  });

  it("la pila va desde SP hasta antes del fondo", () => {
    const cells = layoutCells({ ...base, sp: 0xfd });
    expect(cells.slice(0xfc).map(c => c.kind)).toEqual([null, "stack", "stack", null]);
  });
});
