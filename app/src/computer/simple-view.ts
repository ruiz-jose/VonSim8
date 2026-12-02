import { atom } from "jotai";

import type { Settings } from "@/lib/settings/schema";

/**
 * Vista simple para las primeras clases: la computadora muestra solo CPU,
 * buses y memoria. El PIC, los dispositivos de E/S y el registro FLAGS
 * aparecen únicamente cuando el programa que se ejecuta los necesita.
 *
 * Lo que necesita el programa se calcula al iniciar cada ejecución
 * (ver `startRun` en simulation.ts), igual que el registro SP.
 */

/**
 * Instrucciones que muestran FLAGS en la vista simple: sumas y restas (que
 * las actualizan, como dice el panel del ciclo) y las que leen las banderas.
 */
const FLAG_INSTRUCTIONS = [
  "ADD",
  "SUB",
  "INC",
  "DEC",
  "NEG",
  "CMP",
  "JZ",
  "JNZ",
  "JC",
  "JNC",
  "JS",
  "JNS",
  "JO",
  "JNO",
  "ADC",
  "SBB",
  "PUSHF",
  "POPF",
];

export function usesFlagInstructions(instructions: readonly string[]): boolean {
  return instructions.some(name => FLAG_INSTRUCTIONS.includes(name));
}

/** El programa cargado usa las banderas (sumas, restas, saltos condicionales, CMP, interrupciones…). */
export const programUsesFlagsAtom = atom(false);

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
  flags: boolean;
  pic: boolean;
  keyboardAndScreen: boolean;
  switchesAndLeds: boolean;
  printer: boolean;
};

/** Nombres, para el alumno, de lo que la vista simple agrega por pedido del programa. */
export function describeExtras(needs: ProgramNeeds): string[] {
  const extras: string[] = [];
  if (needs.flags) extras.push("FLAGS");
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
