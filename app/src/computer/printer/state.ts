import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

export const bufferAtom = atom<Byte<8>[]>([]);
export const paperAtom = atom("");
/** Caracteres que entran en el buffer (Printer.BUFFER_SIZE en el simulador). */
export const BUFFER_SIZE = 5;
/** Señal busy, tal como la ve el módulo conectado. */
export const printerBusyAtom = atom(false);
/** Último carácter que viajó por el cable de datos. */
export const sentCharAtom = atom<number>(null as number);

export function resetPrinterState(computer: ComputerState) {
  store.set(sentCharAtom, null);
  store.set(printerBusyAtom, false);
  if (!computer.io.printer) return;

  store.set(
    bufferAtom,
    computer.io.printer.buffer.map(char => Byte.fromUnsigned(char, 8)),
  );
  store.set(paperAtom, computer.io.printer.paper);
  store.set(printerBusyAtom, computer.io.printer.buffer.length >= BUFFER_SIZE);
}
