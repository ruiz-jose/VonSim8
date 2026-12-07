/**
 * Recuerda qué se guardó en cada byte de la pila (AL, BL, IP, FLAGS...), para
 * mostrarlo en la memoria y en el panel de la pila.
 *
 * Toda escritura a la pila pasa por `pushToStack` en el simulador: primero
 * copia SP a MAR (`cpu:mar.set` con register "SP") y el registro a MBR
 * (`cpu:mbr.set`), y después escribe (`memory:write.ok`). Con eso alcanza para
 * saber de qué registro vino cada byte, sin tocar el simulador.
 */
import { atom } from "jotai";

import { store } from "@/lib/jotai";

import type { SimulatorEvent } from "../shared/types";

/** Registro de origen de un byte de la pila. */
export type StackSource = "AL" | "BL" | "CL" | "DL" | "IP" | "FLAGS" | "otro";

export type StackOrigins = Record<number, StackSource>;

export const stackOriginsAtom = atom<StackOrigins>({});

export function stackSourceFromRegister(register: string): StackSource {
  const base = register.split(".")[0];
  if (base === "AL" || base === "BL" || base === "CL" || base === "DL") return base;
  if (base === "IP") return "IP";
  if (base === "FLAGS") return "FLAGS";
  return "otro";
}

/** Estado del seguimiento entre eventos. */
export type StackTracking = {
  marFromSP: boolean;
  mbrSource: StackSource | null;
};

/**
 * Procesa un evento: devuelve el nuevo seguimiento y, si el evento escribió en
 * la pila, la dirección y su origen.
 */
export function trackStackEvent(
  tracking: StackTracking,
  event: SimulatorEvent,
): { tracking: StackTracking; write?: { address: number; source: StackSource } } {
  switch (event.type) {
    case "cpu:mar.set":
      return { tracking: { ...tracking, marFromSP: event.register === "SP" } };
    case "cpu:mbr.set":
      return { tracking: { ...tracking, mbrSource: stackSourceFromRegister(event.register) } };
    case "memory:write.ok":
      if (!tracking.marFromSP) return { tracking };
      return {
        tracking,
        write: { address: event.address.value, source: tracking.mbrSource ?? "otro" },
      };
    default:
      return { tracking };
  }
}

let tracking: StackTracking = { marFromSP: false, mbrSource: null };

/** Llamado por `handleEvent` con cada evento del simulador. */
export function recordStackEvent(event: SimulatorEvent) {
  const result = trackStackEvent(tracking, event);
  tracking = result.tracking;
  if (result.write) {
    const { address, source } = result.write;
    store.set(stackOriginsAtom, prev => ({ ...prev, [address]: source }));
  }
}

export function resetStackOrigins() {
  tracking = { marFromSP: false, mbrSource: null };
  store.set(stackOriginsAtom, {});
}

/** Texto corto para el rótulo de la celda. */
export function stackSourceShort(source: StackSource): string {
  return source === "otro" ? "?" : source;
}

/** Explicación del dato guardado, para la ventana emergente y el panel de la pila. */
export function describeStackSource(source: StackSource, value: number): string {
  const hex = value.toString(16).toUpperCase().padStart(2, "0");
  switch (source) {
    case "IP":
      return `Dirección de retorno (IP guardado por CALL o por una interrupción): RET o IRET vuelve a ${hex}h.`;
    case "FLAGS":
      return "FLAGS guardados por una interrupción: IRET los restaura al volver.";
    case "otro":
      return "Dato guardado en la pila.";
    default:
      return `Copia de ${source} guardada con PUSH ${source}: POP la saca.`;
  }
}
