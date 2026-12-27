import "@testing-library/jest-dom";

import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { store } from "@/lib/jotai";

import { traceProgressAtom } from "./progress";
import { TraceDialog } from "./TraceDialog";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");

const open = (props: Partial<React.ComponentProps<typeof TraceDialog>> = {}) =>
  render(
    <Provider store={store}>
      <TraceDialog source="HLT" syntax="masm" onClose={vi.fn()} {...props} />
    </Provider>,
  );
const press = (...keys: string[]) => keys.forEach(key => fireEvent.keyDown(document.body, { key }));
const check = () => fireEvent.click(screen.getByTestId("trace-check"));
const cell = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}: `) });

describe("TraceDialog", () => {
  beforeEach(() => store.set(traceProgressAtom, null));

  it("se completa con las teclas y avisa al terminar", () => {
    const onComplete = vi.fn();
    open({ onComplete });
    check(); // MAR ← IP: los dos están en 00
    fireEvent.click(cell("IP"));
    fireEvent.click(screen.getByRole("button", { name: "1" }));
    press("ArrowRight", "ArrowRight", "d", "0", "Enter");
    expect(screen.getByTestId("trace-message")).toHaveTextContent("Bien");
    fireEvent.click(cell("IR"));
    press("D", "0", "Enter");
    expect(screen.getByTestId("trace-finished")).toHaveTextContent("Los 3 pasos");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][0]).toMatchObject({ done: 3, firstTry: 3, revealed: 0 });
  });

  it("marca el error, explica el paso y recién al segundo ofrece la respuesta", () => {
    const { unmount } = open({ hideSteps: true });
    check();
    expect(screen.getByTestId("trace-active")).toHaveTextContent("¿Qué hace la CPU");
    check();
    expect(cell("IP")).toHaveAttribute("aria-invalid", "true");
    expect(cell("MAR")).toHaveAttribute("aria-invalid", "false");
    expect(screen.getByTestId("trace-message")).toHaveTextContent("IP avanza");
    expect(screen.getByTestId("trace-active")).toHaveTextContent("IP ← IP + 1");
    expect(screen.queryByText("Ver la respuesta")).toBeNull();
    check();
    fireEvent.click(screen.getByText("Ver la respuesta"));

    // Al volver a abrirla sigue en el mismo paso
    unmount();
    open({ hideSteps: true });
    expect(store.get(traceProgressAtom)).toMatchObject({ done: 2, revealed: 1 });
    expect(cell("MBR")).toHaveTextContent("D0");
  });

  it("si el programa tiene errores lo dice y no muestra la tabla", () => {
    open({ source: "MOV AL," });
    expect(screen.getByTestId("trace-dialog")).toHaveTextContent("tiene errores");
    expect(screen.queryByTestId("trace-check")).toBeNull();
  });
});
