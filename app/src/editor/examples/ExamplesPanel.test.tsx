import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ExamplesPanel } from "./ExamplesPopover";

describe("ExamplesPanel", () => {
  it("muestra los ejemplos del tema que se despliega", () => {
    render(<ExamplesPanel onOpenExample={() => true} onOpenFile={vi.fn()} />);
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
