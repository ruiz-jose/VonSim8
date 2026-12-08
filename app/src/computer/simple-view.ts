import { atom } from "jotai";

/**
 * La computadora muestra CPU, buses y memoria. El PIC (con Timer y reloj) y
 * los dispositivos de E/S aparecen únicamente cuando el programa que se
 * ejecuta los necesita.
 *
 * Lo que necesita el programa se calcula al iniciar cada ejecución
 * (ver `startRun` en simulation.ts), igual que el registro SP.
 */

/** El programa cargado usa interrupciones (INT/CLI/STI/IRET o el PIC): se muestra el flag I. */
export const programUsesInterruptsAtom = atom(false);

type ProgramNeeds = {
  pic: boolean;
  keyboardAndScreen: boolean;
  switchesAndLeds: boolean;
  printer: boolean;
  trafficLight: boolean;
  sevenSegment: boolean;
};

/** Puertos de las salidas simples (sin PIO ni configuración previa). */
export const TRAFFIC_LIGHT_PORT = 0x50;
export const SEVEN_SEGMENT_PORT = 0x51;

type IOInstruction = { instruction: string };

/** Puerto fijo de una instrucción IN/OUT ya ensamblada (también con constantes EQU). */
function fixedPort(instruction: IOInstruction): number | null {
  if (instruction.instruction !== "IN" && instruction.instruction !== "OUT") return null;
  try {
    const operation = (instruction as { operation?: { port: string; address?: unknown } })
      .operation;
    if (operation?.port !== "fixed") return null;
    return Number(operation.address);
  } catch {
    return null;
  }
}

/** ¿Alguna instrucción IN/OUT del programa usa este puerto? */
export function usesIOPort(instructions: readonly IOInstruction[], port: number): boolean {
  return instructions.some(i => fixedPort(i) === port);
}

/** Nombres, para el alumno, de lo que se agrega porque el programa lo usa. */
export function describeExtras(needs: ProgramNeeds): string[] {
  const extras: string[] = [];
  // Con el PIC se conectan también el Timer y el reloj
  if (needs.pic) extras.push("PIC", "Timer y reloj");
  if (needs.keyboardAndScreen) extras.push("teclado y pantalla");
  if (needs.switchesAndLeds) extras.push("llaves y luces (PIO)");
  if (needs.printer) extras.push("impresora (Handshake)");
  if (needs.trafficLight) extras.push("semáforo");
  if (needs.sevenSegment) extras.push("display de 7 segmentos");
  return extras;
}

/** "a", "a y b", "a, b y c" */
export function joinSpanish(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}
