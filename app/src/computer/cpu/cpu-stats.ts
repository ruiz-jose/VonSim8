import { groupByInstruction, summarizeInstruction } from "./instruction-summary";
import type { CycleMessage } from "./state";

/** Ciclos de una instrucción ejecutada, para el gráfico de estadísticas. */
export type InstructionCycles = {
  /** Número de orden en la ejecución, desde 1. */
  order: number;
  instruction: string;
  fetch: number;
  execute: number;
  interrupt: number;
  total: number;
};

export type CpuStats = {
  /** Instrucciones terminadas, en el orden en que se ejecutaron. */
  instructions: InstructionCycles[];
  /** Instrucción a medio hacer: todavía no entra en las cuentas. */
  current: InstructionCycles | null;
  cycles: number;
  fetch: number;
  execute: number;
  interrupt: number;
  /** Ciclos por instrucción, o null si todavía no terminó ninguna. */
  cpi: number | null;
};

/**
 * Estadísticas del programa a partir de los pasos del panel "Ciclo de
 * instrucción": así las dos partes de la pantalla cuentan siempre lo mismo.
 */
export function cpuStats(messages: CycleMessage[], lastComplete: boolean): CpuStats {
  const all = groupByInstruction(messages).map((steps, index): InstructionCycles => {
    const summary = summarizeInstruction(steps);
    return {
      order: index + 1,
      instruction: summary.instruction ?? "",
      fetch: summary.fetchCycles,
      execute: summary.executeCycles,
      interrupt: summary.interruptCycles,
      total: summary.cycles,
    };
  });
  const current = lastComplete ? null : (all.pop() ?? null);
  const sum = (key: "fetch" | "execute" | "interrupt" | "total") =>
    all.reduce((acc, item) => acc + item[key], 0);
  const cycles = sum("total");
  return {
    instructions: all,
    current,
    cycles,
    fetch: sum("fetch"),
    execute: sum("execute"),
    interrupt: sum("interrupt"),
    cpi: all.length > 0 ? cycles / all.length : null,
  };
}

/** Número con coma decimal y sin ceros de más: 5.5 → "5,5", 6 → "6". */
export function formatDecimal(value: number, digits = 2): string {
  return String(Number(value.toFixed(digits))).replace(".", ",");
}
