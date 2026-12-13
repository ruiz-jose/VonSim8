import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom, type PrimitiveAtom } from "jotai";

import { store } from "@/lib/jotai";

export const ORIGAtom = atom(Byte.zero(8));
export const DESTAtom = atom(Byte.zero(8));
export const CONTAtom = atom(Byte.zero(8));
export const CTRLAtom = atom(Byte.zero(8));
/** Último byte que pasó por el DMA (lo leyó de memoria y lo va a escribir). */
export const DATAAtom = atom(Byte.zero(8));

/**
 * Qué está haciendo el DMA:
 * - idle: no está copiando (o la CPU lo está programando)
 * - hold: pidió el bus (HOLD) y espera que la CPU lo ceda
 * - bus: tiene el bus (HLDA) y copia
 * - done: terminó la copia
 */
export type DMAPhase = "idle" | "hold" | "bus" | "done";
export const dmaPhaseAtom = atom<DMAPhase>("idle");

/** Dirección de memoria que está leyendo o escribiendo el DMA (para el texto de estado). */
export type DMAAccess = { kind: "read" | "write"; address: number };
export const dmaAccessAtom = atom(null as DMAAccess | null) as PrimitiveAtom<DMAAccess | null>;

export function resetDMAState(computer: ComputerState) {
  store.set(dmaPhaseAtom, "idle");
  store.set(dmaAccessAtom, null);
  const dma = computer.io.dma;
  if (!dma) return;
  store.set(ORIGAtom, Byte.fromUnsigned(dma.ORIG, 8));
  store.set(DESTAtom, Byte.fromUnsigned(dma.DEST, 8));
  store.set(CONTAtom, Byte.fromUnsigned(dma.CONT, 8));
  store.set(CTRLAtom, Byte.fromUnsigned(dma.CTRL, 8));
  store.set(DATAAtom, Byte.fromUnsigned(dma.DATA, 8));
}
