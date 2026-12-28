import { fireEvent, render, screen } from "@testing-library/react";
import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { BinaryLook } from "./BinaryLook";
import { encode, type Operation, OPERATIONS, type Register, REGISTERS } from "./encode";
import { InterruptLook } from "./InterruptLook";
import { JumpLook } from "./JumpLook";
import { PortLook } from "./PortLook";
import { StackLook } from "./StackLook";

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

describe("explicaciones de «Mirá»", () => {
  it("los bytes son los que arma el ensamblador", () => {
    for (const operation of Object.keys(OPERATIONS) as Operation[]) {
      for (const to of Object.keys(REGISTERS) as Register[]) {
        for (const from of Object.keys(REGISTERS) as Register[]) {
          const program = assemble(`${operation} ${to}, ${from}\nHLT`) as any;
          expect(program.success).toBe(true);
          expect([...program.instructions[0].toBytes()], `${operation} ${to}, ${from}`).toEqual([
            encode(operation, to, from),
          ]);
        }
      }
    }
  });

  it("binario: el byte cambia con la instrucción elegida", () => {
    render(<BinaryLook />);
    expect(screen.getByText("31h")).toBeInTheDocument();
    click("SUB");
    expect(screen.getByTestId("bits-operación")).toHaveTextContent("0110");
    expect(screen.getByText("61h")).toBeInTheDocument();
  });

  it("saltos: salta solo si la resta da cero", () => {
    render(<JumpLook />);
    expect(screen.getByTestId("look-z")).toHaveTextContent("0");
    click("5");
    expect(screen.getByTestId("look-z")).toHaveTextContent("1");
    expect(screen.getByText("Salta a Iguales")).toBeInTheDocument();
    click("8");
    expect(screen.getByText("No salta: sigue de largo")).toBeInTheDocument();
  });

  it("pila: sale primero el último que entró", () => {
    render(<StackLook />);
    expect(screen.getByRole("button", { name: "POP" })).toBeDisabled();
    click("PUSH 5");
    expect(screen.getByRole("status")).toHaveTextContent("SP bajó a FEh y ahí se guardó el 5");
    click("PUSH 8");
    click("POP");
    expect(screen.getByRole("status")).toHaveTextContent("salió el 8");
    expect(screen.getByRole("status")).toHaveTextContent("SP subió a FEh");
  });

  it("entrada y salida: la luz cambia recién con OUT", () => {
    render(<PortLook />);
    click("1");
    expect(screen.getByRole("status")).toHaveTextContent("no hay ninguna luz prendida");
    click("OUT 50h, AL");
    expect(screen.getByRole("status")).toHaveTextContent("00000001b");
    expect(screen.getByRole("status")).toHaveTextContent("luz roja");
  });

  it("interrupciones: al final vuelve a donde estaba", () => {
    render(<InterruptLook />);
    for (let i = 0; i < 4; i++) click("¿Y después?");
    expect(screen.getByRole("status")).toHaveTextContent("Vuelve al programa");
    click("Ver de nuevo");
    expect(screen.getByRole("status")).toHaveTextContent("Llega la interrupción");
  });
});
