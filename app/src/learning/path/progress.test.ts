import { describe, expect, it } from "vitest";

import { ejemplos } from "@/editor/examples/examples";
import { missions } from "@/missions/missions";

import { nextStep, pathProgress, type Saved, stepKey } from "./progress";
import { searchPath } from "./search";
import { placeOfMission, STEPS, stepTitle, topics, tutorialById } from "./topics";

const nothing: Saved = { steps: [], missions: [], tutorials: [], firstCycleDone: false };
const next = (saved: Partial<Saved>, last: unknown = null) => {
  const step = nextStep(pathProgress({ ...nothing, ...saved }), last);
  return step && `${step.topic.id} ${step.step + 1}`;
};

describe("contenido del camino", () => {
  it("cada misión y cada ejemplo está en un solo tema", () => {
    const inPath = topics.flatMap(t => [...t.missions, ...t.more.missions]);
    expect([...inPath].sort()).toEqual(missions.map(m => m.id).sort());
    const files = topics.flatMap(t => [t.example, ...t.more.examples]);
    expect([...files].sort()).toEqual(ejemplos.map(e => e.filename).sort());
  });

  it("todos los pasos tienen título y las lecturas existen", () => {
    for (const topic of topics) {
      for (let i = 0; i < STEPS; i++) expect(stepTitle(topic, i), topic.id).toBeTruthy();
      const { look } = topic;
      const tutorials = [
        ...(topic.more.tutorials ?? []),
        ...(look.type === "tutorial" ? [look.tutorial] : []),
      ];
      for (const id of tutorials) expect(tutorialById(id), id).toBeDefined();
    }
  });

  it("sabe en qué paso está cada misión", () => {
    expect(placeOfMission("mayor")).toMatchObject({ topic: { id: "saltos" }, step: 3 });
    expect(placeOfMission("par")).toMatchObject({ topic: { id: "saltos" }, step: null });
    expect(placeOfMission("no-existe")).toBeNull();
  });
});

describe("avance", () => {
  it("empieza por el primer paso y sigue en orden", () => {
    expect(next({})).toBe("ciclo 1");
    expect(next({ firstCycleDone: true })).toBe("ciclo 2");
    expect(next({ firstCycleDone: true, steps: [stepKey("ciclo", 1)] })).toBe("ciclo 3");
  });

  it("sigue en el último tema, aunque haya otros sin terminar", () => {
    expect(next({}, "pila")).toBe("pila 1");
    expect(next({ steps: ["pila:mira"] }, "pila")).toBe("pila 2");
    // Lo guardado antes de que existiera el camino: el tema más avanzado que empezó
    expect(next({ missions: ["suma", "mayor"] })).toBe("saltos 1");
  });

  it("al completar un tema pasa al siguiente, y al final vuelve a lo que falta", () => {
    const done = (id: string) => {
      const topic = topics.find(t => t.id === id)!;
      return { steps: [`${id}:mira`, `${id}:proba`], missions: [...topic.missions] };
    };
    expect(next(done("saltos"), "saltos")).toBe("memoria 1");
    expect(next(done("interrupciones"), "interrupciones")).toBe("ciclo 1");
    const all = topics.map(t => done(t.id));
    const saved = { steps: all.flatMap(d => d.steps), missions: all.flatMap(d => d.missions) };
    expect(next(saved)).toBeNull();
    expect(pathProgress({ ...nothing, ...saved }).every(p => p.complete)).toBe(true);
  });

  it("cuenta las misiones y los tutoriales que ya estaban guardados", () => {
    const [ciclo, , , memoria] = pathProgress({
      ...nothing,
      missions: ["suma", "doble", "tercero", "no-existe", 3],
      tutorials: ["memory"],
    });
    expect(ciclo.done).toEqual([false, false, false, false, true]);
    expect(memoria.done).toEqual([true, false, true, false, false]);
  });

  it("tolera datos guardados rotos", () => {
    expect(next({ steps: "x", missions: null, tutorials: 5 }, { a: 1 })).toBe("ciclo 1");
  });
});

describe("buscador", () => {
  it("encuentra programas y misiones por nombre, tema o instrucción", () => {
    const titles = (query: string) => searchPath(query).map(f => f.title);
    expect(titles("semaforo")).toEqual(
      expect.arrayContaining(["Semáforo", "Semáforo de velocidad"]),
    );
    expect(titles("CALL")).toContain("Pila: CALL y RET");
    expect(titles("zzz")).toEqual([]);
    expect(titles("  ")).toEqual([]);
  });
});
