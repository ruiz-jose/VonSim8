import { describe, expect, it } from "vitest";

import {
  levelProgress,
  levels,
  missionsOf,
  newlyEarnedLevel,
  stages,
  stagesInUse,
  validDone,
} from "./levels";
import { missions } from "./missions";

describe("mapa de niveles", () => {
  it("cada nivel tiene misiones y las misiones van en el orden del mapa", () => {
    for (const level of levels) expect(missionsOf(level.id).length).toBeGreaterThan(0);
    const order = missions.map(m => levels.findIndex(l => l.id === m.level));
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("las etapas incluyen todos los niveles, en el orden del mapa", () => {
    expect(stages.flatMap(s => s.levels)).toEqual(levels.map(l => l.id));
  });

  it("muestra una etapa más al avanzar, y nunca esconde lo empezado", () => {
    const inUse = (done: string[], active?: Parameters<typeof stagesInUse>[1]) =>
      stagesInUse(levelProgress(done), active);
    expect(inUse([])).toBe(1);
    expect(inUse(["suma"])).toBe(1);
    expect(inUse(["par"])).toBe(2);
    expect(inUse([], "pila")).toBe(3);
    const firstStage = missions.filter(m => stages[0].levels.includes(m.level)).map(m => m.id);
    expect(inUse(firstStage)).toBe(2);
    expect(inUse(missions.map(m => m.id))).toBe(3);
  });

  it("conserva el progreso guardado con los ids de las primeras misiones", () => {
    // Ids que ya podían estar en el localStorage de los alumnos (PR #223).
    const old = [
      "suma",
      "resta-memoria",
      "doble",
      "mayor",
      "par",
      "contar-ceros",
      "sumar-tabla",
      "buscar",
    ];
    expect(validDone(old)).toEqual(old);
    expect(validDone(["suma", "no-existe", 3, null])).toEqual(["suma"]);
    expect(validDone("roto")).toEqual([]);
    const saltos = levelProgress(old).find(p => p.level.id === "saltos")!;
    expect(saltos).toMatchObject({ done: 5, total: 5, earned: true });
  });

  it("avisa la insignia solo al cumplir la última misión del nivel", () => {
    expect(newlyEarnedLevel([], "suma")).toBeNull();
    expect(newlyEarnedLevel(["suma", "doble"], "copiar-registros")?.id).toBe("registros");
    expect(newlyEarnedLevel(["suma", "doble", "copiar-registros"], "suma")).toBeNull();
  });
});
