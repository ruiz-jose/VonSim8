import type { ContentKind } from "@/computer/shared/kind-colors";

/**
 * Ficha de cada instrucción y directiva de VonSim8, en lenguaje común.
 * Los textos entre `comillas invertidas` se muestran como código.
 */
export type HelpEntry = {
  /** Color del rótulo: el mismo que usa la memoria para cada tipo. */
  kind: ContentKind | "other";
  title: string;
  /** Formas válidas, para recordar cómo se escribe. */
  syntax: string;
  /** Qué hace, usando los operandos reales de la línea. */
  what: (ops: string[], label: string | null) => string;
  /** Registros, memoria o dispositivos que cambian. */
  changes: (ops: string[], label: string | null) => string[];
  /** Flags que cambia, en lenguaje común. */
  flags: string;
  tip?: string;
};

/** Operando i, o un nombre genérico si la línea está incompleta. */
export const arg = (ops: string[], i: number, fallback: string) => `\`${ops[i] || fallback}\``;
export const plain = (ops: string[], i: number, fallback: string) => ops[i] || fallback;
