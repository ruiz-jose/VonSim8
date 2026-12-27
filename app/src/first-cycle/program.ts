import { buildTrace, type TraceStep } from "@/trace/build-trace";

/** Programa del recorrido. Las instrucciones se presentan de a una. */
export const FIRST_CYCLE_PROGRAM = "MOV AL, 5\nADD AL, 3\nSUB AL, 1\nHLT";

/**
 * Los pasos salen del simulador (el mismo cálculo que la tabla de seguimiento):
 * los valores que se ven acá son los que después se ven al ejecutar.
 */
export const { steps, rows } = buildTrace(FIRST_CYCLE_PROGRAM).trace!;

/** Cómo está la computadora después de los primeros `done` pasos. */
export const stateAfter = (done: number) => (done === 0 ? steps[0].before : steps[done - 1].after);

/** Pasos de cada instrucción: 3 de búsqueda y 3 de ejecución. */
export const STEPS_PER_INSTRUCTION = 6;
export const FETCH = 3;

export const instructionSteps = (index: number): TraceStep[] =>
  steps.slice(index * STEPS_PER_INSTRUCTION, (index + 1) * STEPS_PER_INSTRUCTION);

/** La cuenta que hace la ALU en un paso, si la usa. */
export function aluCount(step: TraceStep | undefined): string | null {
  const operation = /^AL ← AL (ADD|SUB) MBR/.exec(step?.action ?? "")?.[1];
  if (!operation) return null;
  const { AL, MBR } = step.before.registers;
  return `${AL} ${operation === "ADD" ? "+" : "−"} ${MBR} = ${step.after.registers.AL}`;
}

/** Al leer un byte del programa, IP suma 1 en el mismo paso. */
export const readsProgram = ({ action }: TraceStep) => action.endsWith("IP ← IP + 1");

/** El paso como se escribe en el simulador, sin lo que el recorrido no explica (los flags). */
export const shortAction = ({ action }: TraceStep) =>
  action
    .replace(/read\((.*)\) \| .*/, "$1")
    .replace(" | update(FLAGS)", "")
    .replace(" ADD ", " + ")
    .replace(" SUB ", " − ");
