import { describe, expect, it } from "vitest";

import { assemble, reservedAddressesForSyscalls, syscalls } from "../src";

describe("Llamadas al sistema", () => {
  it("solo quedan INT 6 (teclado, C0h) e INT 7 (pantalla, D0h)", () => {
    expect(syscalls.map(([n, address]) => [n, address.unsigned])).toEqual([
      [6, 0xc0],
      [7, 0xd0],
    ]);
  });

  it("protege las entradas 06h y 07h del vector, pero ya no la 05h", () => {
    expect([...reservedAddressesForSyscalls]).toEqual([6, 7]);
  });

  it("permite usar la entrada 05h del vector en un programa con INT", () => {
    expect(assemble("ORG 05h\nDB 20h\nORG 20h\nINT 5\nHLT").success).toBe(true);
  });
});
