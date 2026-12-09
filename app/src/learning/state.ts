import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

/** Pestañas del Centro de aprendizaje. */
export type LearningTab = "misiones" | "tutoriales" | "ayuda";

/** Si el Centro de aprendizaje está abierto. */
export const learningOpenAtom = atom(false);

/** Última pestaña elegida: se recuerda entre visitas. */
export const learningTabAtom = atomWithStorage<LearningTab>("vonsim8-learning-tab", "misiones");

/** Tutoriales terminados al menos una vez. */
export const completedTutorialsAtom = atomWithStorage<string[]>("vonsim8-tutorials-done", []);

/** Filtra lo guardado: solo ids de tutoriales que existen, sin repetir. */
export function validTutorialsDone(saved: unknown, ids: readonly string[]): string[] {
  if (!Array.isArray(saved)) return [];
  return ids.filter(id => saved.includes(id));
}
