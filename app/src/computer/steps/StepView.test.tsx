import "@testing-library/jest-dom";

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "jotai";
import { afterEach, describe, expect, it, vi } from "vitest";

import { messageHistoryAtom } from "@/computer/cpu/state";
import { dataAddressesAtom, programAddressesAtom } from "@/computer/memory/state";
import { store } from "@/lib/jotai";

import { StepView } from "./StepView";

const renderView = (onShowDiagram = vi.fn()) =>
  render(
    <Provider store={store}>
      <StepView onShowDiagram={onShowDiagram} />
    </Provider>,
  );

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");

describe("StepView", () => {
  afterEach(() => {
    store.set(messageHistoryAtom, []);
    store.set(programAddressesAtom, []);
    store.set(dataAddressesAtom, []);
  });

  it("antes de ejecutar invita a tocar el botón de avanzar", () => {
    renderView();
    expect(screen.getByTestId("current-step")).toHaveTextContent("Listo para empezar");
  });

  it("muestra el último paso con la instrucción como la escribió el alumno", () => {
    renderView();
    act(() => {
      store.set(programAddressesAtom, [
        { address: 0, name: "mov al, x", length: "1", mnemonic: "MOV" },
      ]);
      const instruction = "MOV AL, [07]";
      store.set(messageHistoryAtom, [
        { cycle: 1, stage: "Captación", action: "MAR ← IP", instruction, marAddress: 0 },
        {
          cycle: 7,
          stage: "Obtención de operandos",
          action: "MBR ← read(Memoria[MAR])",
          explanation: "Se lee la variable x.",
          instruction,
          marAddress: 7,
        },
      ]);
    });
    const step = screen.getByTestId("current-step");
    expect(step).toHaveTextContent("mov al, x");
    expect(step).toHaveTextContent("MBR ← read(Memoria[MAR])");
    expect(step).toHaveTextContent("Se lee la variable x.");
    expect(screen.getByText("07h")).toBeInTheDocument();
  });

  it("muestra solo las filas cercanas hasta que se pide toda la memoria", () => {
    renderView();
    const cells = () => document.querySelectorAll("[data-testid=memory-component] [role=button]");
    expect(cells()).toHaveLength(24);
    fireEvent.click(screen.getByRole("button", { name: /ver toda/i }));
    expect(cells()).toHaveLength(256);
  });

  it("los dispositivos que se miran o se tocan van antes que la CPU", () => {
    renderView();
    const order = document.querySelectorAll(
      "[data-testid=step-devices], [data-testid=cpu-component], [data-testid=memory-component], [data-testid=step-modules]",
    );
    expect([...order].map(e => e.getAttribute("data-testid"))).toEqual([
      "step-devices",
      "cpu-component",
      "memory-component",
      "step-modules",
    ]);
  });

  it("al terminar muestra las variables que cambiaron", () => {
    renderView();
    act(() => {
      // La memoria está en cero: "z" empezó valiendo 5 y terminó en 0
      store.set(dataAddressesAtom, [{ address: 9, label: "z", length: "", value: 5 }]);
      store.set(messageHistoryAtom, [
        { cycle: 4, stage: "Ejecución", action: "Detenido", instruction: "HLT" },
      ]);
    });
    expect(screen.getByTestId("program-result")).toHaveTextContent("z: 05h → 00h");
  });
});
