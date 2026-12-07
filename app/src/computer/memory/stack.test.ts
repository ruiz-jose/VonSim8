import { describe, expect, it } from "vitest";

import { stackRoleAt } from "./stack";

describe("stackRoleAt", () => {
  it("con la pila vacía solo marca el fondo", () => {
    expect(stackRoleAt(0xff, 0xff)).toBe("empty");
    expect(stackRoleAt(0xfe, 0xff)).toBeNull();
  });

  it("marca el tope en SP y los datos entre SP y FEh", () => {
    // Tres PUSH: SP = FCh, datos en FCh, FDh y FEh
    expect(stackRoleAt(0xfc, 0xfc)).toBe("top");
    expect(stackRoleAt(0xfd, 0xfc)).toBe("data");
    expect(stackRoleAt(0xfe, 0xfc)).toBe("data");
  });

  it("no marca el fondo ni las celdas libres por encima del tope", () => {
    expect(stackRoleAt(0xff, 0xfc)).toBeNull();
    expect(stackRoleAt(0xfb, 0xfc)).toBeNull();
  });
});
