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
  | "sevenSegment";
export const chipSelectTargetAtom = atom(null as ChipSelectTarget | null);
