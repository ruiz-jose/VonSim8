import "@testing-library/jest-dom";

import { render, screen } from "@testing-library/react";
import { createStore } from "jotai";
import { Provider as JotaiProvider } from "jotai/react";
import { describe, expect, it, vi } from "vitest";

import { LANDSCAPE_QUERY, PORTRAIT_QUERY } from "@/hooks/usePhone";

import App from "./App";
// Eliminada referencia a NotificationProvider

(globalThis as any).ResizeObserver = class {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  observe() {}
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  unobserve() {}
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  disconnect() {}
};
(globalThis as any).__COMMIT_HASH__ = "test-hash";

// Mock para usePWAUpdate
vi.mock("@/hooks/usePWAUpdate", () => ({
  usePWAUpdate: () => ({
    updateInfo: { available: false },
    updateApp: vi.fn(),
  }),
}));

vi.mock("virtual:pwa-register/react", () => ({
  useRegisterSW: () => ({}),
}));

// Con jotai mockeado todo parece abierto; «Aprender» tiene su propia prueba
vi.mock("@/learning/LearningCenter", () => ({ LearningCenter: () => null }));
vi.mock("@/learning/path/PathButton", () => ({ PathButton: () => null }));
vi.mock("@/learning/path/TryCard", () => ({ TryCard: () => null, TryFinished: () => null }));

// Wrapper con providers necesarios
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const store = createStore();
  return <JotaiProvider store={store}>{children}</JotaiProvider>;
};

/** Simula la pantalla que cumple esa consulta (null: la compu). */
function setScreen(matching: string | null) {
  vi.mocked(window.matchMedia).mockImplementation(
    query =>
      ({
        matches: query === matching,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }) as unknown as MediaQueryList,
  );
}

describe("App layout", () => {
  it("renders DesktopLayout on large screens", () => {
    setScreen(null);
    render(<App />, { wrapper: TestWrapper });
    expect(screen.getByTestId("header")).toBeInTheDocument();
    // Puedes agregar más asserts para DesktopLayout
  });

  it("renders MobileLayout on small screens", () => {
    setScreen(PORTRAIT_QUERY);
    render(<App />, { wrapper: TestWrapper });
    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByTestId("footer")).toBeInTheDocument();
    // Puedes agregar más asserts para MobileLayout
  });

  it("deja la pantalla para el diagrama con el celular acostado", () => {
    setScreen(LANDSCAPE_QUERY);
    render(<App />, { wrapper: TestWrapper });
    expect(screen.getByTestId("app-container")).toHaveAttribute("data-landscape", "true");
    expect(screen.queryByTestId("footer")).not.toBeInTheDocument();
  });
});
