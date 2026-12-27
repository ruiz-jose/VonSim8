import { assemble } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { ejemplos } from "@/editor/examples/examples";

import { describeExtras, detectProgramNeeds } from "./simple-view";

function extrasOf(filename: string): string[] {
  const ejemplo = ejemplos.find(e => e.filename === filename);
  if (!ejemplo) throw new Error(`No existe el ejemplo ${filename}`);
  const result = assemble(ejemplo.contenido);
  if (!result.success) throw new Error(`El ejemplo ${filename} no ensambla`);
  return describeExtras(detectProgramNeeds(result.instructions, result.mayUsePIC ?? false));
}

describe("detectProgramNeeds en los ejemplos", () => {
  it("cada ejemplo muestra los dispositivos con los que interactúa", () => {
    // INT 6 y INT 7 son independientes
    expect(extrasOf("ingresar_caracter.asm")).toEqual(["teclado"]);
    expect(extrasOf("holamundo.asm")).toEqual(["pantalla"]);
    expect(extrasOf("pantalla_out.asm")).toEqual(["pantalla"]);
    expect(extrasOf("control_leds.asm")).toEqual(["llaves y luces (PIO)"]);
    expect(extrasOf("semaforo.asm")).toEqual(["semáforo"]);
    // Puertos del Handshake con EQU
    expect(extrasOf("impresora_sondeo.asm")).toEqual(["impresora (Handshake)"]);
    expect(extrasOf("timer_mensaje.asm")).toEqual(["PIC", "Timer y reloj", "pantalla"]);
    expect(extrasOf("sumador.asm")).toEqual([]);
  });

  it("el ejemplo del DMA muestra el PIC pero no el Timer ni el reloj", () => {
    expect(extrasOf("dma_copiar.asm")).toEqual(["PIC", "DMA"]);
  });

  it("el contador de pulsaciones muestra el teclado (IRQ1 configurada con EQU)", () => {
    expect(extrasOf("contador_press.asm")).toContain("teclado");
    expect(extrasOf("contador_press.asm")).not.toContain("pantalla");
    expect(extrasOf("contador_press.asm")).toContain("PIC");
    // La interrupción la pide el teclado: el Timer estaría de más
    expect(extrasOf("contador_press.asm")).not.toContain("Timer y reloj");
  });
});
