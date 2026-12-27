import "@testing-library/jest-dom";

import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ejemplos } from "@/editor/examples/examples";
import { JotaiProvider, store } from "@/lib/jotai";
import { suggestedMission } from "@/missions/levels";
import { missions } from "@/missions/missions";
import { decodeShared, encodeShared } from "@/share/link";

import { FirstCycle } from "./FirstCycle";
import { flightsOf } from "./fly";
import { BLANKS } from "./MiniTable";
import { FETCH, instructionSteps, steps } from "./program";
import { SCREENS } from "./screens";
import {
  FIRST_CYCLE_ID,
  FIRST_CYCLE_KEY,
  type FirstCycleProgress,
  firstCycleProgressAtom,
  firstCycleViewAtom,
  initialView,
  resumeScreen,
} from "./state";

// setupTests.ts mockea jotai globalmente; esta prueba necesita el estado real
vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("jotai/utils");
vi.mock("@/lib/settings", async original => ({
  ...(await original<object>()),
  useSyntax: () => "masm",
}));

const storage = (data: Record<string, string>) => ({
  length: Object.keys(data).length,
  key: (i: number) => Object.keys(data)[i] ?? null,
  getItem: (key: string) => data[key] ?? null,
});

describe("qué se ve al entrar", () => {
  it("la bienvenida, solo la primera vez", () => {
    expect(initialView("", storage({}))).toBe("welcome");
    expect(initialView("", storage({ ph_x_posthog: "{}" }))).toBe("welcome");
    expect(initialView("", storage({ "vonsim-program": '"HLT"' }))).toBeNull();
  });

  it("vuelve a aparecer si quedó a la mitad, no si se cerró", () => {
    const saved = (status: string) =>
      storage({ [FIRST_CYCLE_KEY]: JSON.stringify({ screen: 4, status }), "vonsim-program": "x" });
    expect(initialView("", saved("started"))).toBe("welcome");
    expect(initialView("", saved("closed"))).toBeNull();
    expect(initialView("", saved("done"))).toBeNull();
    expect(initialView("", storage({ [FIRST_CYCLE_KEY]: "roto" }))).toBeNull();
  });

  it("nunca tapa un enlace compartido", () => {
    for (const hash of ["#m=suma", "#e=sumador.asm", "#p=roto", "#g=primer-ciclo"]) {
      expect(initialView(hash, storage({})), hash).toBeNull();
    }
    const guide = { type: "guide", value: FIRST_CYCLE_ID, syntax: "masm" } as const;
    expect(encodeShared(guide)).toBe("#g=primer-ciclo");
    expect(decodeShared("#g=primer-ciclo")).toEqual(guide);
  });
});

describe("contenido", () => {
  it("cada instrucción son 3 pasos de búsqueda y 3 de ejecución", () => {
    for (const index of [0, 1, 2]) {
      const phases = instructionSteps(index).map(step => step.phase);
      expect(phases.slice(0, FETCH).every(phase => phase === "Búsqueda")).toBe(true);
      expect(phases.slice(FETCH)).toEqual(["Ejecución", "Ejecución", "Ejecución"]);
    }
  });

  it("los valores que nombra el texto son los del simulador", () => {
    const al = [6, 12, 18].map(done => steps[done - 1].after.registers.AL);
    expect(al).toEqual([5, 8, 7]);
    expect(steps.slice(0, 18).every(step => flightsOf(step).length > 0)).toBe(true);
  });

  it("cada pregunta tiene una sola respuesta correcta y cada casillero, su valor", () => {
    for (const { question } of SCREENS) {
      if (question) expect(question.options.filter(option => !option.hint)).toHaveLength(1);
    }
    const execution = instructionSteps(2).slice(FETCH);
    for (const { row, register, options } of BLANKS) {
      expect(options).toContain(execution[row].after.registers[register]);
      expect(new Set(options).size).toBe(3);
    }
  });

  it("sugiere las misiones del ciclo primero, y el ejemplo existe", () => {
    expect(suggestedMission([])?.id).toBe("seguimiento-inmediato");
    expect(suggestedMission(["seguimiento-inmediato"])?.id).toBe("seguimiento-directo");
    expect(suggestedMission(missions.map(m => m.id))).toBeNull();
    expect(ejemplos.some(e => e.filename === "ciclo_instruccion.asm")).toBe(true);
  });

  it("retoma donde quedó, salvo que lo haya terminado", () => {
    expect(resumeScreen({ screen: 4, status: "closed" }, 20)).toBe(4);
    expect(resumeScreen({ screen: 4, status: "done" }, 20)).toBe(0);
    expect(resumeScreen({ screen: 99, status: "closed" }, 20)).toBe(0);
    expect(resumeScreen("roto", 20)).toBe(0);
  });
});

describe("recorrido", () => {
  beforeEach(() => {
    act(() => {
      store.set(firstCycleProgressAtom, null);
      store.set(firstCycleViewAtom, "welcome");
    });
    render(
      <JotaiProvider>
        <FirstCycle />
      </JotaiProvider>,
    );
  });
  const status = () => store.get(firstCycleProgressAtom) as FirstCycleProgress | null;

  it("se puede saltear", () => {
    fireEvent.click(screen.getByTestId("first-cycle-skip"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(status()).toEqual({ screen: 0, status: "closed" });
  });

  it("se completa de punta a punta y lleva a la misión", () => {
    fireEvent.click(screen.getByTestId("first-cycle-start"));
    const execution = instructionSteps(2).slice(FETCH);
    for (const { question, view, title } of SCREENS) {
      expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(title);
      if (view === "end") break;
      if (question) {
        expect(screen.queryByTestId("first-cycle-next")).not.toBeInTheDocument();
        const wrong = question.options.find(option => option.hint)!;
        fireEvent.click(screen.getByRole("button", { name: wrong.text }));
        expect(screen.getByText(wrong.hint)).toBeInTheDocument();
        const right = question.options.find(option => !option.hint)!;
        fireEvent.click(screen.getByRole("button", { name: right.text }));
      }
      if (view === "table") {
        for (const { row, register } of BLANKS) {
          const value = execution[row].after.registers[register];
          fireEvent.click(screen.getByRole("button", { name: `0${value}` }));
        }
      }
      fireEvent.click(screen.getByTestId("first-cycle-next"));
    }
    expect(status()?.status).toBe("done");
    fireEvent.click(screen.getByTestId("first-cycle-mission"));
    expect(window.location.hash).toBe("#m=seguimiento-inmediato");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    window.location.hash = "";
  });
});
