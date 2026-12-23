import { describe, expect, it } from "vitest";

import { gruposEjemplos } from "@/editor/examples/groups";

import { exampleOf, findExample, isOwnWork, rememberShared } from "./content";
import { decodeShared, encodeShared, type Shared, stripComments } from "./link";
import { makeQr } from "./QrCode";

const program = `ORG 20h
  MOV AL, x   ; carga «x» ñandú
  HLT
x DB "a;b", 5
END`;

describe("enlaces compartidos", () => {
  it.each<Shared>([
    { type: "program", value: program, syntax: "masm" },
    { type: "program", value: program, syntax: "nasm" },
    { type: "mission", value: "suma", syntax: "nasm" },
    { type: "example", value: "hola mundo.asm", syntax: "masm" },
  ])("ida y vuelta: $type en $syntax", shared => {
    expect(decodeShared(encodeShared(shared))).toEqual(shared);
  });

  it("solo usa caracteres que no se cortan al pegar el enlace en un chat", () => {
    const hash = encodeShared({ type: "program", value: program, syntax: "nasm" });
    expect(hash).toMatch(/^#p=[\w-]+&s=nasm$/);
  });

  // Un enlace ya repartido tiene que seguir abriendo en las versiones que vienen
  it("abre un enlace generado por la primera versión", () => {
    expect(decodeShared("#p=8_AJ4XL1cwEA")).toEqual({
      type: "program",
      value: "HLT\nEND",
      syntax: "masm",
    });
  });

  it("no hace nada si la dirección no trae nada compartido", () => {
    expect(decodeShared("")).toBeNull();
    expect(decodeShared("#ayuda")).toBeNull();
  });

  it("detecta los enlaces cortados o dañados", () => {
    const hash = encodeShared({ type: "program", value: program, syntax: "masm" });
    expect(decodeShared(hash.slice(0, -12))).toBe("invalid");
    expect(decodeShared("#p=%%%")).toBe("invalid");
    expect(decodeShared("#p=")).toBe("invalid");
    expect(decodeShared("#p=" + "A".repeat(30_000))).toBe("invalid");
  });

  it("rechaza un programa enorme aunque comprimido sea chico", () => {
    const value = "A".repeat(200_000);
    expect(decodeShared(encodeShared({ type: "program", value, syntax: "masm" }))).toBe("invalid");
  });
});

describe("stripComments", () => {
  it("quita los comentarios sin tocar los textos entre comillas", () => {
    expect(stripComments(`; título\n\nORG 20h ; inicio\n  ; nota\nx DB "a;b", ';' ; dato\n`)).toBe(
      `ORG 20h\nx DB "a;b", ';'`,
    );
  });
});

describe("código QR", () => {
  it("devuelve null si el enlace no entra", () => {
    expect(makeQr("https://a.b/#p=" + "x".repeat(3500))).toBeNull();
  });
});

describe("programa propio del alumno", () => {
  const example = gruposEjemplos[1].ejemplos[0];

  it("reconoce un ejemplo sin cambios en las dos sintaxis", () => {
    expect(exampleOf(example.contenido, "masm")).toBe(example);
    expect(findExample(example.filename)).toBe(example);
  });

  it("los nombres de archivo de los ejemplos no se repiten", () => {
    const names = gruposEjemplos.flatMap(g => g.ejemplos.map(e => e.filename));
    expect(new Set(names).size).toBe(names.length);
  });

  it("solo pregunta si hay algo que se perdería", () => {
    localStorage.clear();
    expect(isOwnWork("  \n", "masm")).toBe(false);
    expect(isOwnWork(example.contenido, "masm")).toBe(false);
    expect(isOwnWork(program, "masm")).toBe(true);
    rememberShared(program);
    expect(isOwnWork(program, "masm")).toBe(false);
    expect(isOwnWork(program + "\n; mío", "masm")).toBe(true);
  });
});
