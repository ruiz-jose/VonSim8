import type { Syntax } from "@vonsim/assembler";

import { type Ejemplo, gruposEjemplos } from "@/editor/examples/groups";
import { translate } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { inSyntax } from "@/lib/syntax";

const examples: Ejemplo[] = gruposEjemplos.flatMap(group => group.ejemplos);

/** Último programa abierto desde un enlace: si el alumno no lo tocó, se puede reemplazar. */
const LAST_KEY = "vonsim8-share-last";

const same = (a: string, b: string) => a.trim() === b.trim();

export function findExample(filename: string): Ejemplo | undefined {
  return examples.find(example => example.filename === filename);
}

/** Ejemplo del simulador que está en el editor tal cual, sin cambios. */
export function exampleOf(program: string, syntax: Syntax): Ejemplo | undefined {
  return examples.find(example => same(inSyntax(example.contenido, syntax), program));
}

export function rememberShared(program: string) {
  try {
    localStorage.setItem(LAST_KEY, program);
  } catch {
    // Sin almacenamiento (modo privado): a lo sumo se pregunta de más.
  }
}

function lastShared(): string | null {
  try {
    return localStorage.getItem(LAST_KEY);
  } catch {
    return null;
  }
}

/** ¿El editor tiene algo escrito por el alumno, que se perdería al reemplazarlo? */
export function isOwnWork(program: string, syntax: Syntax): boolean {
  if (!program.trim()) return false;
  const initial = inSyntax(translate(getSettings().language, "editor.example"), syntax);
  if (same(program, initial)) return false;
  const last = lastShared();
  if (last !== null && same(program, last)) return false;
  return !exampleOf(program, syntax);
}
