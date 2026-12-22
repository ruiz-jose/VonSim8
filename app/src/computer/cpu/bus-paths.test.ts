import { describe, expect, it } from "vitest";

import { generateAddressPath } from "./AddressBus";
import { type DataRegister, generateDataPath, generateMBRtoMARPath } from "./DataBus";

/** Puntos de un path hecho con M, L, H y V. */
function points(path: string): [number, number][] {
  let x = 0;
  let y = 0;
  return (path.match(/[MLHV][^MLHV]*/g) ?? []).map((command): [number, number] => {
    const [a, b] = command.slice(1).trim().split(/\s+/).map(Number);
    if (command[0] === "H") x = a;
    else if (command[0] === "V") y = a;
    else [x, y] = [a, b];
    return [x, y];
  });
}

function expectStraight(path: string, label: string) {
  const list = points(path);
  expect(list.length, label).toBeGreaterThan(1);
  for (let i = 1; i < list.length; i++) {
    const [[x0, y0], [x1, y1]] = [list[i - 1], list[i]];
    // 1 px de tolerancia: los registros están centrados en 349 y el MBR en 249
    const straight = Math.abs(x0 - x1) <= 1 || Math.abs(y0 - y1) <= 1;
    expect(straight, `${label}: ${path}`).toBe(true);
  }
}

describe("recorridos de los buses internos de la CPU", () => {
  const registers: DataRegister[] = ["AL", "BL", "CL", "DL", "id", "SP", "IP", "ri", "MBR"];
  const instructions = [undefined, "MOV", "ADD", "PUSH", "POP", "OUT", "IN", "INT", "CALL"];

  it("van siempre en horizontal o vertical, siguiendo el dibujo del bus", () => {
    for (const instruction of instructions) {
      for (const from of registers) {
        for (const to of registers) {
          if (from === to) continue;
          const label = `${from} → ${to} (${instruction ?? "sin instrucción"})`;
          expectStraight(generateDataPath(from, to, instruction), label);
        }
        for (const to of ["left", "right"] as DataRegister[]) {
          expectStraight(generateDataPath(from, to, instruction), `${from} → ${to}`);
        }
      }
      for (const to of registers) {
        expectStraight(generateDataPath("result start" as DataRegister, to), `ALU → ${to}`);
      }
      expectStraight(generateDataPath("MBR", "IR", instruction), "MBR → IR");
      expectStraight(generateDataPath("FLAGS", "MBR", instruction), "FLAGS → MBR");
      expectStraight(generateDataPath("MBR", "FLAGS", instruction), "MBR → FLAGS");
    }
    for (const from of ["IP", "SP", "ri"] as const) {
      expectStraight(generateAddressPath(from), `${from} → MAR`);
    }
    expectStraight(generateMBRtoMARPath(), "MBR → MAR");
  });

  it("no van y vuelven por el mismo tramo", () => {
    // DL está debajo del resto: baja directo al bus principal
    expect(generateDataPath("DL", "MBR", "MOV")).toBe("M 455 165 L 550 165 L 550 250 L 600 250");
    expect(generateDataPath("AL", "left")).toBe(
      "M 455 45 L 550 45 L 550 16 L 90 16 L 90 85 L 220 85",
    );
  });
});
