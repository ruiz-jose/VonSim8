import { atom } from "jotai";

// Átomo para controlar la animación del texto 'Read' en el bus de control RD
export const showReadBusAnimationAtom = atom(false);
// Átomo para controlar la animación del texto 'Write' en el bus de control WR
export const showWriteBusAnimationAtom = atom(false);

/**
 * Componente que eligió el Chip select en el acceso actual: "mem" (memoria) o el
 * módulo de E/S. null cuando no hay acceso en curso.
 */
export type ChipSelectTarget =
  | "mem"
  | "pic"
  | "pio"
  | "timer"
  | "handshake"
  | "trafficLight"
  | "sevenSegment"
  | "screen"
  | "keyboard"
  | "pixelDisplay"
  | "dma";
export const chipSelectTargetAtom = atom(null as ChipSelectTarget | null);

/**
 * Quién maneja el bus del sistema: la CPU o el DMA (después de HOLD/HLDA).
 * Mientras lo tiene el DMA, la CPU espera y no se muestran los textos
 * "Read"/"Write" que salen de la CPU.
 */
export const busMasterAtom = atom<"cpu" | "dma">("cpu");
