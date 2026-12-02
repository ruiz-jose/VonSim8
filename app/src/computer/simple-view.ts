import { atom } from "jotai";

import type { Settings } from "@/lib/settings/schema";

/**
 * Vista simple para las primeras clases: la computadora muestra solo CPU,
 * buses y memoria. El PIC y los dispositivos de E/S aparecen únicamente
 * cuando el programa que se ejecuta los necesita. FLAGS se ve siempre.
 *
 * Lo que necesita el programa se calcula al iniciar cada ejecución
 * (ver `startRun` en simulation.ts), igual que el registro SP.
 */

/** El programa cargado usa interrupciones (INT/CLI/STI/IRET o el PIC): se muestra el flag I. */
export const programUsesInterruptsAtom = atom(false);

/**
 * Componentes que la vista simple muestra porque el programa los usa
 * (p. ej. "PIC", "Timer"). Vacío si el programa solo usa CPU y memoria.
 */
export const simpleViewExtrasAtom = atom<string[]>([]);

/**
 * Dispositivos que usa el último programa ejecutado. Al activar la vista
 * simple la computadora pasa a mostrar exactamente estos.
 */
export const programDevicesAtom = atom<Settings["devices"]>({
  keyboardAndScreen: false,
  pic: false,
  pio: null,
  handshake: null,
});

type ProgramNeeds = {
  pic: boolean;
  keyboardAndScreen: boolean;
  switchesAndLeds: boolean;
  printer: boolean;
};

/** Nombres, para el alumno, de lo que la vista simple agrega por pedido del programa. */
export function describeExtras(needs: ProgramNeeds): string[] {
  const extras: string[] = [];
  // Con el PIC se conectan también el Timer y el reloj
  if (needs.pic) extras.push("PIC", "Timer y reloj");
  if (needs.keyboardAndScreen) extras.push("teclado y pantalla");
  if (needs.switchesAndLeds) extras.push("llaves y luces (PIO)");
  if (needs.printer) extras.push("impresora (Handshake)");
  return extras;
}

/** "a", "a y b", "a, b y c" */
export function joinSpanish(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}
