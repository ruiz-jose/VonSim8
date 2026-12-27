import { atomWithStorage } from "jotai/utils";

import {
  type Trace,
  TRACE_REGISTERS,
  type TraceRegister,
  type TraceStep,
  type TraceValues,
} from "./build-trace";

/** Lo que el alumno escribió en la fila actual: solo las celdas que tocó. */
export type Entries = Partial<Record<TraceRegister, string>>;

export type TraceProgress = {
  /** Programa de esta tabla: si cambia, se empieza de nuevo. */
  source: string;
  /** Pasos ya completados. */
  done: number;
  /** Pasos que salieron bien en el primer intento. */
  firstTry: number;
  /** Pasos en los que se pidió ver la respuesta. */
  revealed: number;
  /** Intentos fallidos en el paso actual. */
  misses: number;
};

/** Avance de la última tabla: se guarda para seguir si se cierra o se bloquea el celular. */
export const traceProgressAtom = atomWithStorage<TraceProgress | null>("vonsim8-trace", null);

export const startProgress = (source: string): TraceProgress => ({
  source,
  done: 0,
  firstTry: 0,
  revealed: 0,
  misses: 0,
});

/** El avance guardado, si es de este programa y no está roto. */
export function resumeProgress(saved: unknown, source: string, trace: Trace): TraceProgress {
  const progress = saved as TraceProgress | null;
  const counts = [progress?.done, progress?.firstTry, progress?.revealed, progress?.misses];
  const valid =
    progress?.source === source &&
    counts.every(n => Number.isInteger(n) && n >= 0) &&
    progress.done <= trace.steps.length;
  return valid ? progress : startProgress(source);
}

export const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");

/** ¿Escribió algo distinto de lo que ya había? */
const written = (entry: string | undefined): number | null =>
  entry ? Number.parseInt(entry, 16) : null;

export type CellError = { register: TraceRegister; message: string };

/**
 * Compara la fila con el paso. Una celda vacía quiere decir «no cambia». Los
 * errores dicen qué registro mirar, pero no el valor.
 */
export function checkStep(step: TraceStep, entries: Entries): CellError[] {
  return TRACE_REGISTERS.flatMap(register => {
    const before = step.before.registers[register];
    const expected = step.after.registers[register];
    const got = written(entries[register]);
    if ((got ?? before) === expected) {
      // Si el valor nuevo es igual al anterior, da lo mismo escribirlo o no
      return [];
    }
    if (got === null) return [{ register, message: `${register} cambia en este paso.` }];
    if (before === expected) return [{ register, message: `${register} no cambia en este paso.` }];
    return [{ register, message: `${register} cambia, pero no queda en ${hex(got)}.` }];
  });
}

/** Registros que el paso escribe, aunque el valor nuevo sea igual al que tenían. */
export function writtenRegisters(step: TraceStep): TraceRegister[] {
  return TRACE_REGISTERS.filter(register => new RegExp(`\\b${register} ←`).test(step.action));
}

/** Avance después de completar el paso actual. */
export function completeStep(progress: TraceProgress, revealed = false): TraceProgress {
  return {
    ...progress,
    done: progress.done + 1,
    firstTry: progress.firstTry + (!revealed && progress.misses === 0 ? 1 : 0),
    revealed: progress.revealed + (revealed ? 1 : 0),
    misses: 0,
  };
}

/** Valores de la primera fila: lo que hay en los registros antes de empezar. */
export function initialValues(trace: Trace): TraceValues {
  return trace.steps[0].before.registers;
}
