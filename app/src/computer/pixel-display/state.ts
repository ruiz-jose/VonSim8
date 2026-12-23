import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

/** Filas de la pantalla, de arriba (puerto 70h) hacia abajo (puerto 77h). */
export const PIXEL_ROWS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export type PixelRow = (typeof PIXEL_ROWS)[number];

/** Rojo, como al encender el simulador */
const DEFAULT_COLOR = Byte.fromUnsigned(1, 8);

export const pixelRowAtoms = PIXEL_ROWS.map(() => atom(Byte.zero(8)));
/** Color con el que se pintó cada fila */
export const pixelRowColorAtoms = PIXEL_ROWS.map(() => atom(DEFAULT_COLOR));
/** Color para las próximas filas (puerto 78h) */
export const pixelColorAtom = atom(DEFAULT_COLOR);

/** Cambia cada vez que el programa escribe algo distinto en la pantalla. */
export const pixelDisplayOutputAtom = atom(get =>
  [...pixelRowAtoms, ...pixelRowColorAtoms, pixelColorAtom].map(a => get(a).unsigned).join(","),
);

export function resetPixelDisplayState(computer: ComputerState) {
  const state = computer.io.pixelDisplay;
  const byte = (value: number | undefined, fallback: Byte<8>) =>
    value === undefined ? fallback : Byte.fromUnsigned(value, 8);
  for (const row of PIXEL_ROWS) {
    store.set(pixelRowAtoms[row], byte(state?.rows[row], Byte.zero(8)));
    store.set(pixelRowColorAtoms[row], byte(state?.rowColors[row], DEFAULT_COLOR));
  }
  store.set(pixelColorAtom, byte(state?.color, DEFAULT_COLOR));
}
