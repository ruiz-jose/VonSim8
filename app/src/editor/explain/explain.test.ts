import { DATA_DIRECTIVES, INSTRUCTIONS } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { CATALOG } from "./catalog";
import { explainLine } from "./explain";
import { parseLine } from "./parse-line";

const cell = (list: { name: string; value: string }[] | undefined, name: string) =>
  list?.find(c => c.name === name)?.value;

describe("catálogo", () => {
  it("tiene una ficha para cada instrucción y directiva", () => {
    for (const op of [...INSTRUCTIONS, ...DATA_DIRECTIVES, "ORG", "END"]) {
      expect(CATALOG[op], op).toBeDefined();
    }
  });
});

describe("parseLine", () => {
  it("separa etiqueta, mnemónico y operandos", () => {
    expect(parseLine("bucle: ADD AL, [BL] ; suma")).toMatchObject({
      label: "bucle",
      op: "ADD",
      operands: ["AL", "[BL]"],
    });
    expect(parseLine('msj DB "Hola, mundo", 0')).toMatchObject({
      label: "msj",
      op: "DB",
      operands: ['"Hola, mundo"', "0"],
    });
    expect(parseLine("; solo comentario")).toBeNull();
  });
});

describe("explainLine", () => {
  it("MOV usa los operandos reales", () => {
    const info = explainLine("MOV AL, 5\nHLT", 1)!;
    expect(info.what).toContain("`5`");
    expect(info.changes).toEqual(["AL"]);
    expect(cell(info.example?.after, "AL")).toBe("05h");
  });

  it("ADD toma el valor de la variable y calcula los flags", () => {
    const src = "x DB 3\nMOV AL, 5\nADD AL, x\nHLT";
    const info = explainLine(src, 3)!;
    expect(cell(info.example?.before, "AL")).toBe("05h");
    expect(cell(info.example?.before, "x")).toBe("03h");
    expect(cell(info.example?.after, "AL")).toBe("08h");
    expect(info.example?.flags).toEqual({ Z: 0, C: 0, S: 0, O: 0 });
  });

  it("SUB que da negativo prende C y S", () => {
    const info = explainLine("MOV AL, 2\nSUB AL, 3\nHLT", 2)!;
    expect(cell(info.example?.after, "AL")).toBe("FFh (255)");
    expect(info.example?.flags).toMatchObject({ C: 1, S: 1, Z: 0 });
  });

  it("CMP no cambia el destino", () => {
    const info = explainLine("MOV AL, 4\nCMP AL, 4\nHLT", 2)!;
    expect(info.example?.after).toEqual([]);
    expect(info.example?.note).toContain("iguales");
  });

  it("los saltos condicionales muestran los dos casos con la dirección real", () => {
    const src = "MOV AL, 1\nCMP AL, 1\nJZ fin\nMOV AL, 2\nfin: HLT";
    const info = explainLine(src, 3)!;
    expect(info.entry.title).toBe("Saltar si Z = 1");
    expect(info.example?.cases?.[0]).toMatch(/^Si Z = 1: IP ← [0-9A-F]{2}h/);
  });

  it("OUT al semáforo dice qué luces se prenden", () => {
    const info = explainLine("MOV AL, 5\nOUT 50h, AL\nHLT", 2)!;
    expect(info.what).toContain("el semáforo");
    expect(info.example?.note).toBe("Se enciende: rojo y verde.");
  });

  it("INT 7 muestra el texto de la variable", () => {
    const src = 'msj DB "Hola!"\nMOV BL, OFFSET msj\nMOV AL, 5\nINT 7\nHLT';
    const info = explainLine(src, 4)!;
    expect(info.entry.kind).toBe("io");
    expect(cell(info.example?.after, "Pantalla")).toBe('"Hola!"');
  });

  it("PUSH baja SP y guarda el registro", () => {
    const info = explainLine("MOV AL, 9\nPUSH AL\nHLT", 2)!;
    expect(cell(info.example?.after, "SP")).toBe("FEh");
    expect(cell(info.example?.after, "Memoria[FEh]")).toBe("09h");
  });

  it("DB muestra las celdas que reserva", () => {
    const info = explainLine("v DB 1, 2, 3\nHLT", 1)!;
    expect(info.example?.after.map(c => c.value)).toEqual(["01h", "02h", "03h"]);
  });

  it("no explica comentarios ni líneas vacías", () => {
    expect(explainLine("; hola\n\nHLT", 1)).toBeNull();
    expect(explainLine("; hola\n\nHLT", 2)).toBeNull();
  });
});
