import { atom } from "jotai";

import { programAddressesAtom } from "@/computer/memory/state";
import { store } from "@/lib/jotai";

import { hasINTInstructionAtom, mayUsePICAtom, messageHistoryAtom } from "./state";

/**
 * Chequeo de interrupción que hace la CPU al final de la ejecución de cada
 * instrucción (Stallings). No es una fase nueva: es la pregunta que decide si
 * la próxima búsqueda es la instrucción siguiente o la rutina de interrupción.
 */
export type InterruptCheck = {
  /** El PIC tiene la línea INTR activa (hay un pedido pendiente). */
  intr: boolean;
  /** Bandera IF: las interrupciones están habilitadas. */
  IF: boolean;
};

export const interruptTaken = (check: InterruptCheck) => check.intr && check.IF;

/** Texto del chequeo: la respuesta, el motivo y qué hace la CPU después. */
export function describeInterruptCheck(check: InterruptCheck): {
  answer: "Sí" | "No";
  reason: string;
  next: string;
} {
  if (interruptTaken(check)) {
    return {
      answer: "Sí",
      reason: "el PIC pide atención (INTR = 1) y las interrupciones están habilitadas (IF = 1)",
      next: "la CPU guarda Flags e IP en la pila y salta a la rutina de interrupción",
    };
  }
  if (check.intr) {
    return {
      answer: "No",
      reason:
        "el PIC pide atención (INTR = 1), pero IF = 0: las interrupciones están deshabilitadas",
      next: "sigue la búsqueda de la próxima instrucción",
    };
  }
  return {
    answer: "No",
    reason: "el PIC no pide atención (INTR = 0)",
    next: "sigue la búsqueda de la próxima instrucción",
  };
}

/** Las rutinas del sistema (INT 6 en C0h, INT 7 en D0h) no cuentan como código del alumno. */
const SYSTEM_ROUTINES_START = 0xc0;
const INTERRUPT_FLAG_INSTRUCTIONS = ["CLI", "STI", "IRET"];

/**
 * El programa usa interrupciones (INT, CLI, STI, IRET o el PIC). Si no las
 * usa, el chequeo siempre da "No" y la fila solo agrega ruido: no se muestra.
 */
export const showInterruptCheckAtom = atom(
  get =>
    get(hasINTInstructionAtom) ||
    get(mayUsePICAtom) ||
    get(programAddressesAtom).some(
      entry =>
        entry.address < SYSTEM_ROUTINES_START &&
        INTERRUPT_FLAG_INSTRUCTIONS.includes(entry.mnemonic ?? ""),
    ),
);

let pending: InterruptCheck | null = null;

/** Agrega el chequeo al último paso registrado en el panel. */
function attachToLastStep(check: InterruptCheck) {
  store.set(messageHistoryAtom, prev => {
    const last = prev.at(-1);
    if (!last || last.intCheck) return prev;
    return [...prev.slice(0, -1), { ...last, intCheck: check }];
  });
}

/**
 * La CPU hizo el chequeo. Si atiende la interrupción, se muestra ya (antes de
 * los pasos de la interrupción); si no, al terminar la instrucción, cuando ya
 * quedó registrado su último paso.
 */
export function recordInterruptCheck(check: InterruptCheck) {
  if (interruptTaken(check)) {
    pending = null;
    attachToLastStep(check);
  } else {
    pending = check;
  }
}

/** Fin de la instrucción: muestra el chequeo que quedó pendiente, si lo hay. */
export function flushInterruptCheck() {
  if (pending) attachToLastStep(pending);
  pending = null;
}

export function resetInterruptCheck() {
  pending = null;
}
