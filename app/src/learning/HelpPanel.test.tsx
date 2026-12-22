import { readFileSync } from "node:fs";

import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HelpPanel, SIM_SHORTCUTS } from "./HelpPanel";

describe("pestaña Ayuda del Centro de aprendizaje", () => {
  it("abre la guía de primeros pasos y el recorrido", () => {
    const onShowFirstSteps = vi.fn();
    const onShowTour = vi.fn();
    render(<HelpPanel onShowFirstSteps={onShowFirstSteps} onShowTour={onShowTour} />);

    fireEvent.click(screen.getByTestId("help-first-steps"));
    expect(onShowFirstSteps).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByTestId("help-interface-tour"));
    expect(onShowTour).toHaveBeenCalledOnce();
  });

  it("solo muestra atajos que la simulación atiende", () => {
    const controls = readFileSync("src/components/useRunControls.ts", "utf8");
    for (const { key } of SIM_SHORTCUTS) {
      expect(controls).toContain(`"${key.replace("Shift+", "")}"`);
    }
  });
});
