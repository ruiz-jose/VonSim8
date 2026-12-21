import { useAtomValue } from "jotai";

import { flagsFromByte } from "./canonical-step";
import { controlStepAtom } from "./control-step";
import { microRoutine } from "./micro-routine";
import { cycleAtom, messageHistoryAtom, registerAtoms } from "./state";

/** Partes del diagrama de la CPU que pueden participar de un paso del ciclo. */
export type CpuPart =
  | "AL"
  | "BL"
  | "CL"
  | "DL"
  | "id"
  | "ri"
  | "SP"
  | "IP"
  | "IR"
  | "MAR"
  | "MBR"
  | "ALU";

const REGISTER_PARTS: Record<string, CpuPart> = {
  AL: "AL",
  AX: "AL",
  BL: "BL",
  BX: "BL",
  CL: "CL",
  CX: "CL",
  DL: "DL",
  DX: "DL",
  ID: "id",
  RI: "ri",
  SP: "SP",
  IP: "IP",
  IR: "IR",
  MAR: "MAR",
  MBR: "MBR",
};

const ALU_OPS = /\b(?:ADD|ADC|SUB|SBB|AND|OR|XOR|CMP|NOT|NEG|MUL|DIV|MOD)\b|update\(FLAGS\)/i;

/**
 * Partes de la CPU que trabajan en un paso del ciclo, a partir de su texto
 * (la misma notación del panel "Ciclo de instrucción", ej. "IR ← MBR").
 * Devuelve un conjunto vacío si el paso no se conoce: en ese caso no se
 * atenúa nada.
 */
export function activeParts(step: string | null | undefined): Set<CpuPart> {
  const parts = new Set<CpuPart>();
  if (!step) return parts;

  for (const word of step.match(/[A-Z]+/gi) ?? []) {
    const part = REGISTER_PARTS[word.toUpperCase()];
    if (part) parts.add(part);
  }

  // Leer o escribir la memoria usa la dirección del MAR y el dato del MBR
  if (/Memoria\[MAR\]/i.test(step)) {
    parts.add("MAR");
    parts.add("MBR");
  }

  // La ALU calcula (los contadores IP y SP se incrementan solos)
  for (const raw of step.split("|")) {
    const part = raw.trim();
    if (ALU_OPS.test(part)) parts.add("ALU");
    const m = /^(\w+) ← (\w+) [+-] 1$/.exec(part);
    if (m && m[1] === m[2] && !["IP", "SP"].includes(m[1].toUpperCase())) parts.add("ALU");
  }

  return parts;
}

/** Pasos ya registrados de la instrucción en curso (para rutinas sin documentar). */
export function useRecordedSteps(activeIndex: number | null): string[] {
  const history = useAtomValue(messageHistoryAtom);
  if (activeIndex === null || !Array.isArray(history)) return [];
  let start = -1;
  history.forEach((m, i) => {
    if (m.cycle === 1) start = i;
  });
  const tail = start === -1 ? [] : history.slice(start).map(m => m.action);
  return tail.length <= activeIndex + 1 ? tail : [];
}

/** Texto del paso que la unidad de control está ejecutando (null si no hay ninguno). */
export function useActiveStep(): string | null {
  const cycle = useAtomValue(cycleAtom);
  const controlStep = useAtomValue(controlStepAtom);
  const flagsByte = useAtomValue(registerAtoms.FLAGS);
  const active = controlStep?.index ?? null;
  const recorded = useRecordedSteps(active);
  if (active === null || cycle.phase === "stopped") return null;
  const metadata = "metadata" in cycle ? cycle.metadata : null;
  const rows = microRoutine(metadata, flagsFromByte(flagsByte), recorded, active);
  return rows[active]?.step ?? null;
}

/** Partes de la CPU que participan del paso en curso. */
export function useActiveParts(): Set<CpuPart> {
  return activeParts(useActiveStep());
}
