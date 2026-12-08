import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CycleStepList } from "./CycleStepList";
import type { CycleMessage } from "./state";

const step = (cycle: number, instruction: string, action: string): CycleMessage => ({
  cycle,
  stage: "Captación",
  action,
  explanation: `Explicación de ${action} en ${instruction}`,
  instruction,
});

const messages: CycleMessage[] = [
  step(1, "MOV AL, [07]", "MAR ← IP"),
  step(2, "MOV AL, [07]", "IR ← MBR"),
  step(1, "ADD AL, [08]", "MAR ← IP"),
  step(2, "ADD AL, [08]", "IR ← MBR"),
];

describe("CycleStepList", () => {
  it("resume las instrucciones anteriores en una línea", () => {
    render(<CycleStepList messages={messages} liveStep={null} />);
    const summary = screen.getByText("MOV AL, [07]").closest("summary");
    expect(summary).not.toBeNull();
    expect(summary?.textContent).toContain("2 ciclos");
    expect(summary?.closest("details")?.open).toBe(false);
  });

  it("muestra solo la explicación del paso actual y las otras al tocarlas", () => {
    render(<CycleStepList messages={messages} liveStep={null} />);
    expect(screen.getByText("Explicación de IR ← MBR en ADD AL, [08]")).toBeTruthy();
    expect(screen.queryByText("Explicación de MAR ← IP en ADD AL, [08]")).toBeNull();

    const pasoAnterior = screen.getAllByText("MAR ← IP").at(-1)!.closest("li")!;
    fireEvent.click(pasoAnterior);
    expect(screen.getByText("Explicación de MAR ← IP en ADD AL, [08]")).toBeTruthy();
  });
});
