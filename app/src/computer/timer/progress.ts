export type TimerProgress = {
  /**
   * - idle: COMP todavía en 0, falta programarlo
   * - counting: CONT va camino a COMP
   * - equal: son iguales, pero el Timer no pidió la interrupción (p. ej., los igualó un OUT)
   * - passed: CONT ya pasó COMP; tiene que dar la vuelta en FFh
   * - request: CONT llegó a COMP con un tic y el Timer pidió la interrupción
   */
  status: "idle" | "counting" | "equal" | "passed" | "request";
  /** Tics que faltan para que CONT llegue a COMP. */
  remaining: number;
};

/** Qué está haciendo el Timer según sus registros. */
export function timerProgress(cont: number, comp: number, requested: boolean): TimerProgress {
  const remaining = (comp - cont + 256) % 256;
  if (cont === comp && requested) return { status: "request", remaining };
  if (comp === 0) return { status: "idle", remaining };
  if (cont === comp) return { status: "equal", remaining };
  return { status: cont < comp ? "counting" : "passed", remaining };
}
