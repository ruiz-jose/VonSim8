import "@testing-library/jest-dom";

import { act, render, screen } from "@testing-library/react";
import { Provider } from "jotai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { messageHistoryAtom } from "@/computer/cpu/state";
import { programModifiedAtom } from "@/editor/state";
import { store } from "@/lib/jotai";
import { settingsAtom } from "@/lib/settings";

import { RunBar } from "./RunBar";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");
vi.unmock("@/computer/simulation");

const renderBar = () =>
  render(
    <Provider store={store}>
      <RunBar />
    </Provider>,
  );

/** El programa llegó a HLT: la simulación está detenida y quedan sus últimos pasos. */
const finish = () =>
  act(() => {
    store.set(messageHistoryAtom, [
      { cycle: 4, stage: "Ejecución", action: "Detenido", instruction: "HLT" },
    ]);
  });

describe("RunBar", () => {
  beforeEach(() => store.set(settingsAtom, prev => ({ ...prev, language: "es" })));

  afterEach(() => {
    store.set(messageHistoryAtom, []);
    store.set(programModifiedAtom, false);
  });

  it("antes de ejecutar, el botón principal avanza un paso", () => {
    renderBar();
    expect(screen.getByTestId("cycle-button")).toHaveTextContent("Siguiente paso");
    expect(screen.getByTestId("new-button")).toBeEnabled();
  });

  it("cuando el programa terminó, avisa que lo que sigue es empezar de nuevo", () => {
    renderBar();
    finish();
    expect(screen.getByTestId("cycle-button")).toHaveTextContent("Empezar de nuevo");
    for (const id of ["phase-button", "new-button", "open-button"]) {
      expect(screen.getByTestId(id)).toBeDisabled();
    }
  });

  it("si después de terminar se cambió el programa, se puede ejecutar directamente", () => {
    renderBar();
    finish();
    act(() => store.set(programModifiedAtom, true));
    expect(screen.getByTestId("cycle-button")).toHaveTextContent("Siguiente paso");
    expect(screen.getByTestId("new-button")).toBeEnabled();
  });
});
