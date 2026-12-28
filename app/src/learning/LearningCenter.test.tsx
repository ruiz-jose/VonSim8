import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { firstCycleProgressAtom } from "@/first-cycle/state";
import { JotaiProvider, store } from "@/lib/jotai";
import { completedMissionsAtom } from "@/missions/state";

import { LearningCenter } from "./LearningCenter";
import {
  lastTopicAtom,
  nextStepAtom,
  openStep,
  pathStepsAtom,
  programOpened,
  tryingAtom,
} from "./path/state";
import { topics } from "./path/topics";
import { completedTutorialsAtom, learningOpenAtom, learningViewAtom } from "./state";

// setupTests.ts mockea jotai globalmente; esta prueba necesita el estado real
vi.unmock("jotai");
vi.unmock("jotai/utils");

const topic = (id: string) => topics.find(t => t.id === id)!;
const click = (id: string) => fireEvent.click(screen.getByTestId(id));

beforeEach(() => {
  window.location.hash = "";
  act(() => {
    store.set(firstCycleProgressAtom, null);
    store.set(completedMissionsAtom, []);
    store.set(completedTutorialsAtom, []);
    store.set(pathStepsAtom, []);
    store.set(lastTopicAtom, null);
    store.set(tryingAtom, null);
    store.set(learningViewAtom, { screen: "path" });
    store.set(learningOpenAtom, true);
  });
  render(
    <JotaiProvider>
      <LearningCenter onShowFirstSteps={vi.fn()} onShowTour={vi.fn()} />
    </JotaiProvider>,
  );
});

describe("Aprender", () => {
  it("muestra el paso que sigue y los siete temas", () => {
    expect(screen.getByRole("region", { name: "Tu próximo paso" })).toHaveTextContent(
      "Paso 1 de 5 · Mirá: Tu primer ciclo",
    );
    for (const { id } of topics) expect(screen.getByTestId(`topic-${id}`)).toBeInTheDocument();
  });

  it("de Mirá pasa a Probá, y el ejemplo queda como paso en curso solo si se abrió", () => {
    click("topic-saltos");
    click("step-1");
    expect(screen.getByRole("heading", { name: "Cómo decide la CPU" })).toBeInTheDocument();
    click("look-continue");
    expect(store.get(learningOpenAtom)).toBe(false);
    expect(window.location.hash).toBe("#e=sumarsiiguales.asm");
    expect(store.get(tryingAtom)).toBeNull();
    act(() => programOpened("sumarsiiguales.asm"));
    expect(store.get(tryingAtom)).toBe("saltos");
    expect(store.get(nextStepAtom)).toMatchObject({ topic: { id: "saltos" }, step: 1 });
    // Abrir otro programa lo cierra
    act(() => programOpened("sumarsiiguales.asm"));
    expect(store.get(tryingAtom)).toBeNull();
  });

  it("al completar los cinco pasos muestra la insignia y el tema siguiente", () => {
    act(() => {
      store.set(completedMissionsAtom, [...topic("saltos").missions]);
      store.set(pathStepsAtom, ["saltos:proba"]);
      openStep(topic("saltos"), 0);
    });
    expect(screen.getByTestId("look-continue")).toHaveTextContent("Listo");
    click("look-continue");
    expect(screen.getByTestId("topic-badge")).toHaveTextContent("Decisiones y bucles");
    expect(screen.getByTestId("topic-next")).toHaveTextContent("Seguir con Memoria y tablas");
  });

  it("lo que no hace falta está plegado", () => {
    click("topic-ciclo");
    expect(screen.queryByText("El doble de un número")).not.toBeInTheDocument();
    click("topic-more");
    fireEvent.click(screen.getByText("El doble de un número"));
    expect(window.location.hash).toBe("#m=doble");
  });

  it("busca y abre una misión", () => {
    click("learning-search");
    fireEvent.change(screen.getByLabelText("Buscar un programa o una misión"), {
      target: { value: "contar ceros" },
    });
    fireEvent.click(screen.getByText("Contar ceros"));
    expect(window.location.hash).toBe("#m=contar-ceros");
  });
});
