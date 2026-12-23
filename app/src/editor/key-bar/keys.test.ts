import { describe, expect, it } from "vitest";

import { applyKey, keysFor, positionAt, prefersLowercase, programNames } from "./keys";

const PROGRAM = `x DB 3 ; un dato
TAM EQU 5
bucle: MOV AL, x
JMP bucle`;

const labels = (before: string, source = PROGRAM, syntax: "masm" | "nasm" = "masm") =>
  keysFor(positionAt(before), source, syntax).map(key => key.label);

const type = (line: string, insert: string) => {
  const edit = applyKey(line, line.length, insert);
  return line.slice(0, edit.from) + edit.insert + line.slice(edit.to);
};

describe("positionAt", () => {
  it("reconoce qué se está escribiendo", () => {
    expect(positionAt("  mo")).toEqual({ at: "start" });
    expect(positionAt("fin: ")).toEqual({ at: "start" });
    expect(positionAt("MOV ")).toEqual({ at: "operand", mnemonic: "MOV", index: 0 });
    expect(positionAt("fin: mov al, ")).toEqual({ at: "operand", mnemonic: "MOV", index: 1 });
    expect(positionAt("x ")).toEqual({ at: "after-name" });
    expect(positionAt("x db ")).toEqual({ at: "data" });
  });

  it("no sugiere nada en comentarios, textos ni después de HLT", () => {
    expect(positionAt("MOV AL, 1 ; copia ").at).toBe("none");
    expect(positionAt('m DB "hola ').at).toBe("none");
    expect(positionAt("HLT ").at).toBe("none");
  });
});

describe("keysFor", () => {
  it("al empezar la línea ofrece instrucciones", () => {
    expect(labels("").slice(0, 3)).toEqual(["MOV", "ADD", "SUB"]);
  });

  it("como destino ofrece registros y variables, no constantes", () => {
    expect(labels("MOV ")).toEqual(["AL", "BL", "CL", "DL", "x", "[BL]"]);
  });

  it("como origen agrega constantes y direcciones", () => {
    expect(labels("MOV AL, ")).toEqual(["AL", "BL", "CL", "DL", "x", "[BL]", "TAM", "OFFSET"]);
    expect(labels("MOV AL, ", PROGRAM, "nasm")).toContain("[x]");
  });

  it("los saltos ofrecen solo las etiquetas del programa", () => {
    expect(labels("JZ ")).toEqual(["bucle"]);
  });

  it("OUT ofrece AL solo como segundo operando", () => {
    expect(labels("OUT ")).toEqual(["TAM"]);
    expect(labels("OUT 50h, ")).toEqual(["AL"]);
  });
});

describe("applyKey", () => {
  it("completa lo que ya se empezó a escribir", () => {
    expect(type("mo", "MOV ")).toBe("MOV ");
    expect(type("MOV AL, [", "[BL]")).toBe("MOV AL, [BL]");
  });

  it("no toca la palabra anterior", () => {
    expect(type("MOV ", "AL, ")).toBe("MOV AL, ");
    expect(type("MOV AL,", "BL")).toBe("MOV AL, BL");
  });

  it("no repite una coma que ya está", () => {
    const edit = applyKey("MOV , 5", 4, "AL, ");
    expect(edit).toEqual({ from: 4, to: 4, insert: "AL", cursor: 6 });
  });
});

it("programNames separa variables, constantes y etiquetas", () => {
  expect(programNames(PROGRAM)).toEqual({
    variables: ["x"],
    constants: ["TAM"],
    labels: ["bucle"],
  });
});

it("prefersLowercase sigue cómo escribe el alumno", () => {
  expect(prefersLowercase("mov al, x\nhlt")).toBe(true);
  expect(prefersLowercase(PROGRAM)).toBe(false);
  expect(prefersLowercase("")).toBe(false);
});
