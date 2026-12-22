import type { CycleMessage } from "@/computer/cpu/state";

/** Celdas por fila en la vista paso a paso (la mitad que en el diagrama). */
export const STEP_COLUMNS = 8;
const TOTAL_ROWS = 256 / STEP_COLUMNS;

/**
 * Dirección de memoria del último paso que usó (o va a usar) la memoria, o
 * null si todavía no hubo ninguno. En IN y OUT el MAR también lleva números de
 * puerto: esos pasos se saltean, porque no son celdas de memoria.
 */
export function memoryFocus(messages: CycleMessage[]): number | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const { action, instruction = "", marAddress } = messages[i];
    if (marAddress === undefined) continue;
    if (action.includes("Memoria[MAR]")) return marAddress;
    const isPort = /^(?:IN|OUT)\b/i.test(instruction) && !action.startsWith("MAR ← IP");
    if (action.startsWith("MAR ←") && !isPort) return marAddress;
  }
  return null;
}

/**
 * Filas de memoria a mostrar: la de la celda accedida con sus vecinas y, si
 * quedó en otro lado, la fila de la próxima instrucción (IP).
 */
export function memoryRows(focus: number, ip: number): number[] {
  const rowOf = (address: number) => Math.floor(address / STEP_COLUMNS);
  const first = Math.min(Math.max(rowOf(focus) - 1, 0), TOTAL_ROWS - 3);
  const rows = new Set([first, first + 1, first + 2, rowOf(ip)]);
  return [...rows].sort((a, b) => a - b);
}
