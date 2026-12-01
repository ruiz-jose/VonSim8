/**
 * Nombres de fase que ve el alumno.
 *
 * La asignatura sigue a Stallings: el ciclo de instrucción tiene dos fases,
 * búsqueda y ejecución. Internamente el simulador distingue más etapas
 * (obtención de operandos, escritura); acá se muestran como partes de la
 * ejecución, sin agregar fases nuevas.
 */

export type MainPhase = "Búsqueda" | "Ejecución" | "Interrupción";

export type PhaseLabel = {
  phase: MainPhase;
  /** Parte de la ejecución, cuando corresponde (ej. "obtiene operandos"). */
  detail?: string;
};

const OPERANDS = "obtiene operandos";
const WRITE = "guarda resultado";

/** Fase a mostrar para una etapa del panel "Ciclo de instrucción". */
export function phaseOfStage(stage: string): PhaseLabel {
  switch (stage) {
    case "Captación":
      return { phase: "Búsqueda" };
    case "Obtención de operandos":
      return { phase: "Ejecución", detail: OPERANDS };
    case "Escritura":
      return { phase: "Ejecución", detail: WRITE };
    case "Interrupción":
      return { phase: "Interrupción" };
    default:
      return { phase: "Ejecución" };
  }
}

/** Fase a mostrar para el estado actual de la CPU (cycle.phase). */
export function phaseOfCpu(cpuPhase: string | undefined): PhaseLabel | null {
  switch (cpuPhase) {
    case "fetching":
      return { phase: "Búsqueda" };
    case "fetching-operands":
    case "fetching-operands-completed":
      return { phase: "Ejecución", detail: OPERANDS };
    case "executing":
      return { phase: "Ejecución" };
    case "writeback":
      return { phase: "Ejecución", detail: WRITE };
    case "interrupt":
    case "int6":
    case "int7":
      return { phase: "Interrupción" };
    default:
      return null;
  }
}

/** Texto en una línea: "Búsqueda" o "Ejecución · obtiene operandos". */
export function phaseText(label: PhaseLabel | null): string {
  if (!label) return "";
  return label.detail ? `${label.phase} · ${label.detail}` : label.phase;
}
