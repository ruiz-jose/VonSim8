import { MemoryAddress } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom, type PrimitiveAtom } from "jotai";

import { store } from "@/lib/jotai";

import { resetStackOrigins } from "./stack-origin";
import { resetVectorLookup } from "./vector-lookup";

export type ProgramAddress = {
  address: number;
  /** Instrucción completa (primer byte) u operando (bytes siguientes). */
  name: string;
  length: string;
  /** Solo en el primer byte: mnemónico (ej. "MOV") y etiqueta de código (ej. "loop"). */
  mnemonic?: string;
  codeLabel?: string | null;
  /** Byte de una rutina del sistema (INT 6 o 7), no del programa del alumno. */
  system?: boolean;
};

export const programAddressesAtom = atom<ProgramAddress[]>([]);
export type DataAddress = {
  address: number;
  label: string | null;
  length: string;
  /** Valor con el que empieza el programa. */
  value: number;
};

export const dataAddressesAtom = atom<DataAddress[]>([]);

export const memoryAtom = atom(
  new Array<Byte<8>>(MemoryAddress.MAX_ADDRESS + 1).fill(Byte.zero(8)),
);

export const operatingAddressAtom = atom<MemoryAddress>(MemoryAddress.from(0x0020));
export const fixedAddressAtom = atom<MemoryAddress | null>(null);

/**
 * Celda que está accediendo la memoria en este momento: mientras la dirección
 * del MAR viaja se marca como destino, y al llegar se resalta con una
 * animación de lectura o escritura.
 */
export type MemoryAccess = {
  address: number;
  kind: "read" | "write";
  /** "selecting": la dirección va en camino; "active": llegó y la memoria accede */
  phase: "selecting" | "active";
};
export const memoryAccessAtom = atom(
  null as MemoryAccess | null,
) as PrimitiveAtom<MemoryAccess | null>;

/** Anclaje (data-value-anchor) del borde superior de una celda: ahí llega la dirección. */
export const memoryAddressAnchor = (address: number) => `memory.${address}.address`;

// Atom para rastrear direcciones escritas recientemente
export const writtenAddressesAtom = atom<Set<number>>(new Set<number>());

type MemoryShown = { address: MemoryAddress; value: Byte<8> }[];
const CELLS = 256;

export const memoryShownAtom = atom<MemoryShown>(get => {
  // If there's a fixed address, show it and the surrounding addresses
  // Otherwise, show the operating address and the surrounding addresses
  const selected = get(fixedAddressAtom) ?? get(operatingAddressAtom);

  let lowEnd = selected.value - (selected.value % CELLS);
  let highEnd = lowEnd + CELLS - 1;
  // Prevent overflow
  if (highEnd > MemoryAddress.MAX_ADDRESS) {
    highEnd = MemoryAddress.MAX_ADDRESS;
    lowEnd = highEnd - CELLS + 1;
  }

  const memory = get(memoryAtom);
  const result: MemoryShown = [];
  for (let i = 0; i < CELLS; i++) {
    result.push({
      address: MemoryAddress.from(lowEnd + i),
      value: memory[lowEnd + i],
    });
  }
  return result;
});

export function resetMemoryState(computer: ComputerState, resetMemoryState = false) {
  if (resetMemoryState) {
    // Reiniciar todas las posiciones de memoria con ceros
    store.set(
      memoryAtom,
      new Array<Byte<8>>(MemoryAddress.MAX_ADDRESS + 1).fill(Byte.zero(8)), // Llena la memoria con ceros
    );
  } else {
    // Usar los valores actuales de computer.memory
    store.set(
      memoryAtom,
      computer.memory.map(byte => Byte.fromUnsigned(byte, 8)),
    );
  }
  // Reiniciar la dirección de operación a 0x0020
  store.set(operatingAddressAtom, MemoryAddress.from(0x0020));
  // Limpiar las direcciones escritas recientemente
  store.set(writtenAddressesAtom, new Set<number>());
  store.set(memoryAccessAtom, null);
  resetStackOrigins();
  resetVectorLookup();
}

/** Celda bajo el puntero: resalta su fila y su columna, y muestra su dirección arriba. */
export const hoveredCellAtom = atom(null as number | null) as PrimitiveAtom<number | null>;
