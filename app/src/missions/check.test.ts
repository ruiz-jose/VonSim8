import { describe, expect, it } from "vitest";

import { checkMission, describeData } from "./check";
import { missions } from "./missions";

const mission = (id: string) => missions.find(m => m.id === id)!;

/** Una solución correcta por misión: todas tienen que pasar. */
const solutions: Record<string, string> = {
  suma: `A DB 5
B DB 3
MOV AL, A
ADD AL, B
HLT`,
  "resta-memoria": `A DB 9
B DB 4
RES DB 0
MOV AL, A
SUB AL, B
MOV RES, AL
HLT`,
  doble: `N DB 6
MOV DL, N
ADD DL, DL
HLT`,
  mayor: `A DB 3
B DB 8
MAX DB 0
      MOV AL, A
      CMP AL, B
      JC EsB
      JMP Fin
EsB:  MOV AL, B
Fin:  MOV MAX, AL
      HLT`,
  par: `N DB 4
       MOV BL, 0
       MOV AL, N
       AND AL, 1
       JNZ Fin
       MOV BL, 1
Fin:   HLT`,
  "contar-ceros": `TABLA DB 0, 3, 0, 7, 1, 0, 9, 4
        MOV CL, 0
        MOV DL, 0
        MOV BL, OFFSET TABLA
Bucle:  MOV AL, [BL]
        CMP AL, 0
        JNZ Sigue
        INC CL
Sigue:  INC BL
        INC DL
        CMP DL, 8
        JNZ Bucle
        HLT`,
  "sumar-tabla": `ORG 80h
TABLA DB 2, 4, 6, 8, 10
SUMA  DB 0
ORG 20h
        MOV AL, 0
        MOV CL, 5
        MOV BL, OFFSET TABLA
Bucle:  ADD AL, [BL]
        INC BL
        DEC CL
        JNZ Bucle
        MOV SUMA, AL
        HLT`,
  buscar: `X     DB 7
TABLA DB 3, 9, 7, 1, 4, 2
        MOV DL, 0
        MOV CL, 6
        MOV BL, OFFSET TABLA
Bucle:  MOV AL, [BL]
        CMP AL, X
        JZ Esta
        INC BL
        DEC CL
        JNZ Bucle
        JMP Fin
Esta:   MOV DL, 1
Fin:    HLT`,
};

describe("checkMission", () => {
  it.each(missions.map(m => [m.id]))("la solución de %s pasa con todos los casos", id => {
    const result = checkMission(mission(id), solutions[id]);
    expect(result).toEqual({
      ok: true,
      passed: mission(id).cases.length,
      total: mission(id).cases.length,
    });
  });

  it.each(missions.map(m => [m.id]))("el código inicial de %s no pasa", id => {
    expect(checkMission(mission(id), mission(id).starter).ok).toBe(false);
  });

  it("el primer caso usa los valores del código inicial", () => {
    // Si no, el alumno ve en el simulador datos distintos a los del caso que falló.
    for (const m of missions) {
      for (const [name, values] of Object.entries(m.cases[0])) {
        expect(m.starter, `${m.id}: ${name}`).toMatch(
          new RegExp(`^${name}\\s+DB\\s+${values.join(",\\s*")}\\s*$`, "im"),
        );
      }
    }
  });

  it("un resultado escrito a mano no pasa: se prueba con otros datos", () => {
    const result = checkMission(mission("suma"), "A DB 5\nB DB 3\nMOV AL, 8\nHLT");
    expect(result).toMatchObject({
      ok: false,
      passed: 1,
      data: { A: [10], B: [20] },
      message: "AL tenía que terminar en 30 (1Eh), pero quedó en 8 (08h).",
    });
  });

  it("describe los datos en decimal, como en el código", () => {
    expect(describeData({ A: [10], TABLA: [0, 3, 255] })).toBe("A = 10 · TABLA = 0, 3, 255");
  });

  it("revisa el valor final de una variable en memoria", () => {
    const result = checkMission(mission("resta-memoria"), "A DB 9\nB DB 4\nRES DB 0\nHLT");
    expect(result).toMatchObject({
      ok: false,
      passed: 0,
      message: "La variable RES tenía que terminar en 5 (05h), pero quedó en 0 (00h).",
    });
  });

  it("avisa si el programa tiene errores de ensamblado, con la línea", () => {
    const result = checkMission(mission("suma"), "A DB 5\nB DB 3\nMOV AL, \nHLT");
    expect(result.ok).toBe(false);
    expect(result.message).toMatch(/^El programa tiene errores \(línea 3\)/);
  });

  it("avisa si falta una variable o cambió la cantidad de valores", () => {
    const missing = checkMission(mission("suma"), "A DB 5\nMOV AL, A\nHLT");
    expect(missing).toMatchObject({ ok: false, message: expect.stringContaining("variable B") });

    const shorter = checkMission(mission("contar-ceros"), "TABLA DB 0, 1\nHLT");
    expect(shorter).toMatchObject({
      ok: false,
      message: expect.stringContaining("tiene que tener 8 valores y tiene 2"),
    });

    const noOutput = checkMission(mission("mayor"), "A DB 3\nB DB 8\nHLT");
    expect(noOutput).toMatchObject({ ok: false, message: expect.stringContaining("MAX") });
  });

  it("acepta nombres de variables en minúscula", () => {
    const result = checkMission(mission("suma"), "a db 5\nb db 3\nmov al, a\nadd al, b\nhlt");
    expect(result.ok).toBe(true);
  });

  it("avisa si falta HLT", () => {
    const result = checkMission(mission("suma"), "A DB 5\nB DB 3\nMOV AL, A\nADD AL, B");
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining("HLT") });
  });

  it("corta un bucle infinito", () => {
    const result = checkMission(mission("suma"), "A DB 5\nB DB 3\nBucle: JMP Bucle\nHLT");
    expect(result).toMatchObject({ ok: false, message: expect.stringContaining("no terminó") });
  });
});
