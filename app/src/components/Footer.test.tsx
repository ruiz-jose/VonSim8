import { fireEvent, render, screen } from "@testing-library/react";
import { createStore, Provider } from "jotai";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PORTRAIT_QUERY } from "@/hooks/usePhone";

import { Footer } from "./Footer";
import { KeyboardShortcuts } from "./KeyboardShortcuts";

vi.unmock("jotai");
(globalThis as any).__COMMIT_HASH__ = "test-hash";

function renderFooter(phone = false) {
  vi.mocked(window.matchMedia).mockImplementation(
    query =>
      ({
        matches: phone && query === PORTRAIT_QUERY,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
  render(
    <Provider store={createStore()}>
      <Footer />
      <KeyboardShortcuts />
    </Provider>,
  );
}

describe("barra inferior", () => {
  afterEach(() => {
    delete (window as any).codemirror;
    vi.restoreAllMocks();
  });

  it("abre la lista de atajos", () => {
    renderFooter();
    expect(screen.queryByText("Atajos de Teclado")).not.toBeInTheDocument();
    fireEvent.click(screen.getByText("footer.shortcuts"));
    expect(screen.getByText("Atajos de Teclado")).toBeInTheDocument();
  });

  it("no ofrece los atajos en el celular", () => {
    renderFooter(true);
    expect(screen.queryByText("footer.shortcuts")).not.toBeInTheDocument();
    expect(screen.getByText("footer.documentation")).toBeInTheDocument();
    expect(screen.getByText("footer.issue.report")).toBeInTheDocument();
  });

  it("lee el programa al reportar, no al cargar la página", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const read = vi.fn(() => "hlt");
    renderFooter();
    // El editor se monta después que la barra
    (window as any).codemirror = { state: { doc: { toString: read } } };
    fireEvent.click(screen.getByText("footer.issue.report"));
    expect(read).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledOnce();
  });
});
