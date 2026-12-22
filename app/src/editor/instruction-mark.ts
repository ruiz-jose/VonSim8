import type { InstructionMetadata, SystemRoutineMetadata } from "@vonsim/simulator";

export type InstructionMark = {
  /** Posición, en el código del editor, de la línea que se marca. */
  position: number;
  /** Rutina del sistema en ejecución, si la hay. */
  routine: SystemRoutineMetadata | null;
};

/** Última posición marcada del programa del usuario. */
let lastPosition = 0;
/** Desde qué posición del programa se entró a cada rutina, por número de INT. */
const callers = new Map<number, number>();

/**
 * Qué línea marcar en el editor para la instrucción en curso.
 *
 * Las rutinas de INT 6 e INT 7 no están en el editor (su `position` es la del
 * código de la rutina), así que mientras corren queda marcada la línea que las
 * llamó. Se guarda una por rutina porque el PIC puede interrumpir a una rutina
 * con otra del programa y, al volver, hay que marcar de nuevo la llamada.
 */
export function instructionMark(
  instruction: Pick<InstructionMetadata, "position"> &
    Partial<Pick<InstructionMetadata, "systemRoutine">>,
): InstructionMark {
  const routine = instruction.systemRoutine ?? null;
  if (!routine) {
    lastPosition = instruction.position.start;
    return { position: lastPosition, routine };
  }
  if (routine.isFirst) callers.set(routine.int, lastPosition);
  return { position: callers.get(routine.int) ?? lastPosition, routine };
}
