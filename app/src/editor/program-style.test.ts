import { describe, expect, it } from "vitest";

import { lineStyle, nameKinds, namesInLine } from "./program-style";

describe("lineStyle", () => {
  const lines = [
    "; Título",
    ";",
    ";   1. MAR ← IP     indica la celda",
    "",
    "x DB 3   ; un dato",
    'y DB ";" ; otro',
    "; suelta",
    "HLT",
  ];
  const style = (i: number) => lineStyle(lines, i);

  it("agrupa los comentarios seguidos en una nota con título", () => {
    expect(style(0).classes).toEqual(["cm-note", "cm-note-first", "cm-note-title"]);
    expect(style(1).classes).toEqual(["cm-note"]);
    expect(style(2).classes).toEqual(["cm-note", "cm-note-aligned", "cm-note-last"]);
  });

  it("solo la primera línea del programa es título", () => {
    expect(style(6).classes).toEqual(["cm-note", "cm-note-first", "cm-note-last"]);
  });

  it("alinea lo que no entra con el comentario de la línea", () => {
    expect(style(4)).toEqual({ classes: [], hang: 10.5, comment: 9, aligned: false });
    expect(style(7)).toEqual({ classes: [], hang: 0, comment: null, aligned: false });
  });

  it("no confunde un ; entre comillas con un comentario", () => {
    expect(style(5).comment).toBe(9);
  });
});

describe("namesInLine", () => {
  const kinds = nameKinds('x DB 3\nN EQU 5\ntexto DB "x"\nBucle: CMP x, N\nJMP bucle');
  const names = (line: string) => namesInLine(line, kinds).map(n => [n.from, n.to, n.kind]);

  it("distingue variables, constantes y etiquetas", () => {
    expect(names("Bucle: CMP x, N")).toEqual([
      [0, 5, "label"],
      [11, 12, "variable"],
      [14, 15, "constant"],
    ]);
  });

  it("no distingue mayúsculas, como el ensamblador", () => {
    expect(names("JMP BUCLE")).toEqual([[4, 9, "label"]]);
  });

  it("ignora los textos entre comillas y los comentarios", () => {
    expect(names('texto DB "x" ; x')).toEqual([[0, 5, "variable"]]);
  });
});
