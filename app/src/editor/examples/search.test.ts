import { describe, expect, it } from "vitest";

import { ejemplos } from "./examples";
import { gruposEjemplos } from "./groups";
import { buscarEjemplos } from "./search";
import { validOpened, withOpened } from "./state";

const archivos = (texto: string) =>
  buscarEjemplos(texto).flatMap(g => g.ejemplos.map(e => e.filename));

describe("buscarEjemplos", () => {
  it("sin texto devuelve todos los ejemplos, cada uno en un solo grupo", () => {
    expect(buscarEjemplos("  ")).toBe(gruposEjemplos);
    expect(archivos("").sort()).toEqual(ejemplos.map(e => e.filename).sort());
  });

  it("encuentra por instrucción usada en el código, no por los comentarios", () => {
    expect(archivos("mul")).toContain("multiplicar.asm");
    expect(archivos("call")).toEqual(
      expect.arrayContaining(["pila_call_ret.asm", "ciclo_saltos.asm"]),
    );
    expect(archivos("adivine")).toEqual([]);
  });

  it("ignora mayúsculas y tildes", () => {
    expect(archivos("SEMAFORO")).toEqual(["semaforo.asm"]);
  });

  it("un número busca ese ejemplo exacto", () => {
    expect(archivos("1")).toEqual(["ciclo_instruccion.asm"]);
  });

  it("pide que coincidan todas las palabras", () => {
    expect(archivos("impresora sondeo")).toEqual(["impresora_sondeo.asm"]);
    expect(archivos("impresora semaforo")).toEqual([]);
  });
});

describe("ejemplos abiertos", () => {
  it("pasa al final el último abierto, sin repetir", () => {
    expect(withOpened(["a", "b"], "a")).toEqual(["b", "a"]);
  });

  it("tolera datos guardados rotos", () => {
    expect(validOpened(null)).toEqual([]);
    expect(validOpened(["a", 3])).toEqual(["a"]);
  });
});
