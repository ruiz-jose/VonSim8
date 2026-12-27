import { describe, expect, it } from "vitest";

import { changedVariables } from "./changed-variables";

const memoryWith = (values: Record<number, number>) =>
  Array.from({ length: 256 }, (_, address) => ({ unsigned: values[address] ?? 0 }));

const data = (address: number, label: string | null, value: number) => ({
  address,
  label,
  value,
  length: "",
});

describe("changedVariables", () => {
  it("devuelve solo las variables que cambiaron", () => {
    const variables = [data(7, "x", 3), data(8, "y", 2), data(9, "z", 0)];
    expect(changedVariables(variables, memoryWith({ 7: 3, 8: 2, 9: 5 }))).toEqual([
      { name: "z", before: 0, after: 5 },
    ]);
  });

  it("nombra por su posición a los elementos de una tabla", () => {
    const table = [data(10, "tabla", 1), data(11, null, 2), data(12, null, 3)];
    expect(changedVariables(table, memoryWith({ 10: 1, 11: 2, 12: 9 }))).toEqual([
      { name: "tabla+2", before: 3, after: 9 },
    ]);
  });
});
