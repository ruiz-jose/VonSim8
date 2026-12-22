import { render, screen } from "@testing-library/react";
import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import { RegisterDetails } from "./RegisterDetails";

const byte = (value: number) => Byte.fromUnsigned(value, 8);

describe("RegisterDetails", () => {
  it("explica un registro que guarda una dirección y dice a qué celda apunta", () => {
    render(<RegisterDetails name="IP" registerKey="cpu.IP" value={byte(0x0c)} />);
    expect(screen.getByText("Puntero de instrucción")).toBeTruthy();
    expect(screen.getByText("0Ch")).toBeTruthy();
  });

  it("muestra el puerto de un registro de E/S y no dice que apunta a una celda", () => {
    render(<RegisterDetails name="PA" registerKey="pio.PA" value={byte(0xff)} port="30h" />);
    expect(screen.getByText("Puerto 30h")).toBeTruthy();
    expect(screen.queryByText(/Ahora apunta/)).toBeNull();
  });
});
