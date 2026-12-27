import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { JotaiProvider, store } from "@/lib/jotai";

import { ExamplesPanel } from "./ExamplesPopover";
import { openedExamplesAtom, showAllTopicsAtom } from "./state";

// setupTests.ts mockea jotai globalmente; esta prueba necesita el estado real
vi.unmock("jotai");
vi.unmock("jotai/utils");

const renderPanel = () =>
  render(
    <JotaiProvider>
      <ExamplesPanel onOpenExample={() => true} onOpenFile={vi.fn()} />
    </JotaiProvider>,
  );
const topics = () => screen.getAllByRole("region").length;

beforeEach(() => {
  store.set(openedExamplesAtom, []);
  store.set(showAllTopicsAtom, false);
});

describe("ExamplesPanel", () => {
  it("al principio muestra pocos temas y recuerda que se pidieron todos", () => {
    const { unmount } = renderPanel();
    expect(topics()).toBe(3);
    fireEvent.click(screen.getByRole("button", { name: "Ver 5 temas más" }));
    expect(topics()).toBe(8);
    unmount();
    renderPanel();
    expect(topics()).toBe(8);
  });

  it("no esconde los temas que el alumno ya usó", () => {
    store.set(openedExamplesAtom, ["semaforo.asm"]);
    renderPanel();
    expect(topics()).toBe(6);
    expect(screen.getByText("Cambia las luces de un semáforo")).toBeTruthy();
  });

  it("muestra los ejemplos del tema que se despliega", () => {
    renderPanel();
    fireEvent.click(screen.getByTestId("all-topics"));
    expect(screen.queryByText("Contador de pulsaciones")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /^Interrupciones/ }));
    expect(screen.getByText("Contador de pulsaciones")).toBeTruthy();
  });

  it("busca y abre el ejemplo elegido", () => {
    const onOpenExample = vi.fn(() => true);
    render(<ExamplesPanel onOpenExample={onOpenExample} onOpenFile={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Buscar un ejemplo"), { target: { value: "semáforo" } });
    fireEvent.click(screen.getByText("Cambia las luces de un semáforo"));
    expect(onOpenExample).toHaveBeenCalledWith(
      expect.objectContaining({ filename: "semaforo.asm" }),
    );
  });

  it("avisa cuando ningún ejemplo coincide", () => {
    render(<ExamplesPanel onOpenExample={() => true} onOpenFile={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Buscar un ejemplo"), { target: { value: "zzz" } });
    expect(screen.getByRole("status").textContent).toContain("zzz");
  });
});
