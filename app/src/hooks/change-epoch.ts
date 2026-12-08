import { atom } from "jotai";

/**
 * Cuenta las instrucciones que empezaron (evento cpu:cycle.start).
 *
 * `useChangeHighlight` borra el resaltado cuando cambia: así, aunque el
 * programa corra de un tirón hasta el final, solo queda marcado lo que cambió
 * la última instrucción y no se acumulan todas las escrituras del programa.
 */
export const instructionEpochAtom = atom(0);
