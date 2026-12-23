import { faPlay } from "@fortawesome/free-solid-svg-icons";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RunButton } from "@/components/RunButton";

const setup = (props: { isActive: boolean; disabled: boolean }) => {
  const onRun = vi.fn();
  const onPause = vi.fn();
  render(
    <RunButton
      testId="cycle-button"
      icon={faPlay}
      label="Ciclo"
      shortcut="F7"
      pauseLabel="Pausar"
      pauseShortcut="Espacio"
      onRun={onRun}
      onPause={onPause}
      {...props}
    />,
  );
  return { onRun, onPause };
};

describe("RunButton", () => {
  it("ejecuta y muestra su tecla cuando está en reposo", () => {
    const { onRun, onPause } = setup({ isActive: false, disabled: false });
    fireEvent.click(screen.getByRole("button", { name: "Ciclo" }));
    expect(onRun).toHaveBeenCalledOnce();
    expect(onPause).not.toHaveBeenCalled();
    expect(screen.getByText("F7")).toBeInTheDocument();
  });

  it("pasa a ser Pausar mientras su modo corre, aunque los demás estén deshabilitados", () => {
    const { onRun, onPause } = setup({ isActive: true, disabled: true });
    fireEvent.click(screen.getByRole("button", { name: "Pausar" }));
    expect(onPause).toHaveBeenCalledOnce();
    expect(onRun).not.toHaveBeenCalled();
    expect(screen.getByText("Espacio")).toBeInTheDocument();
  });

  it("no se puede usar mientras corre otro modo", () => {
    setup({ isActive: false, disabled: true });
    expect(screen.getByRole("button", { name: "Ciclo" })).toBeDisabled();
  });
});
