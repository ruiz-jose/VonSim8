import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { JotaiProvider } from "@/lib/jotai";

import { Settings } from "./Settings";

// Esta prueba necesita el estado y la configuración reales
vi.unmock("jotai");
vi.unmock("jotai/utils");
vi.unmock("@/lib/settings");

(globalThis as any).ResizeObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};

it("muestra lo que más se usa y deja el resto plegado, también al volver", () => {
  const view = () =>
    render(
      <JotaiProvider>
        <Settings />
      </JotaiProvider>,
    );
  const { unmount } = view();
  expect(screen.getByText("settings.theme.label")).toBeInTheDocument();
  expect(screen.getByText("settings.speeds.executionUnit")).toBeInTheDocument();
  expect(screen.queryByTestId("device-settings")).toBeNull();
  expect(screen.queryByText("settings.stackPanel.label")).toBeNull();

  fireEvent.click(screen.getByTestId("settings-section-devices"));
  expect(screen.getByTestId("device-settings")).toBeInTheDocument();
  unmount();
  view();
  expect(screen.getByTestId("device-settings")).toBeInTheDocument();
});
