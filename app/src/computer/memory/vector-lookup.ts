/**
 * Marca la entrada del vector de interrupciones que la CPU acaba de leer al
 * atender una interrupción (INT n o una interrupción del PIC), para
 * iluminarla en la memoria hasta que empiece la instrucción siguiente.
 *
 * La lectura del vector se reconoce en los eventos: durante INT o una
 * interrupción por hardware, MAR recibe ri (el número de interrupción) y se
 * lee una dirección del vector (00h a 07h).
 */
import { atom } from "jotai";

import { store } from "@/lib/jotai";

import type { SimulatorEvent } from "../shared/types";
import { VECTOR_SIZE } from "./interrupt-vector";

export type VectorLookup = {
  /** Número de interrupción = dirección de la entrada en el vector. */
  entry: number;
  /** Dirección de la rutina guardada en esa entrada. */
  target: number;
};

// Sin strictNullChecks, atom<T | null>(null) queda de solo lectura: se tipa por el valor inicial
export const vectorLookupAtom = atom(null as VectorLookup | null);

export type VectorTracking = {
  /** Se está ejecutando INT o atendiendo una interrupción del PIC. */
  inInterrupt: boolean;
  marFromRi: boolean;
};

export const initialVectorTracking: VectorTracking = { inInterrupt: false, marFromRi: false };

/**
 * Procesa un evento. `lookup` es la entrada leída (si el evento la leyó),
 * null si hay que apagar la marca, o undefined si no cambia.
 */
export function trackVectorEvent(
  tracking: VectorTracking,
  event: SimulatorEvent,
): { tracking: VectorTracking; lookup?: VectorLookup | null } {
  switch (event.type) {
    case "cpu:cycle.start":
      return {
        tracking: { inInterrupt: event.instruction.name === "INT", marFromRi: false },
        lookup: null,
      };
    case "cpu:cycle.interrupt":
      return { tracking: { ...tracking, inInterrupt: true } };
    case "cpu:mar.set":
      return { tracking: { ...tracking, marFromRi: event.register === "ri" } };
    case "memory:read.ok": {
      const address = event.address.value;
      if (!tracking.inInterrupt || !tracking.marFromRi || address >= VECTOR_SIZE) {
        return { tracking };
      }
      return {
        tracking: { ...tracking, marFromRi: false },
        lookup: { entry: address, target: Number(event.value.unsigned) },
      };
    }
    default:
      return { tracking };
  }
}

let tracking = initialVectorTracking;

/** Llamado por `handleEvent` con cada evento del simulador. */
export function recordVectorEvent(event: SimulatorEvent) {
  const result = trackVectorEvent(tracking, event);
  tracking = result.tracking;
  if (result.lookup !== undefined) store.set(vectorLookupAtom, result.lookup);
}

export function resetVectorLookup() {
  tracking = initialVectorTracking;
  store.set(vectorLookupAtom, null);
}
