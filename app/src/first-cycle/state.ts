import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import { validDone } from "@/missions/levels";
import { missions } from "@/missions/missions";
import type { Mission } from "@/missions/types";
import { decodeShared } from "@/share/link";

/** Nombre del recorrido en los enlaces (`#g=primer-ciclo`): no cambiarlo. */
export const FIRST_CYCLE_ID = "primer-ciclo";

export type FirstCycleProgress = {
  /** Última pantalla vista, para seguir desde ahí. */
  screen: number;
  /** "started": lo empezó y no lo cerró (por ejemplo, se recargó la página). */
  status: "started" | "closed" | "done";
};

export const FIRST_CYCLE_KEY = "vonsim8-first-cycle";
export const firstCycleProgressAtom = atomWithStorage<FirstCycleProgress | null>(
  FIRST_CYCLE_KEY,
  null,
  undefined,
  { getOnInit: true },
);

/** Lo que tapa al simulador: la bienvenida, el recorrido o nada. */
type View = "welcome" | "tour" | null;

/**
 * Qué se muestra al entrar: la bienvenida, solo si este navegador nunca usó el
 * simulador (no hay nada guardado) o dejó el recorrido a la mitad. Un enlace
 * compartido siempre abre directo lo que comparte.
 */
export function initialView(
  hash: string,
  storage: Pick<Storage, "getItem" | "key" | "length">,
): View {
  if (decodeShared(hash) !== null) return null;
  try {
    const saved = storage.getItem(FIRST_CYCLE_KEY);
    if (saved !== null) {
      const progress = JSON.parse(saved) as FirstCycleProgress | null;
      return progress?.status === "started" ? "welcome" : null;
    }
    for (let i = 0; i < storage.length; i++) {
      if (storage.key(i)?.startsWith("vonsim")) return null;
    }
    return "welcome";
  } catch {
    return null; // Sin almacenamiento, la bienvenida aparecería en cada visita
  }
}

function readInitialView(): View {
  try {
    return initialView(window.location.hash, window.localStorage);
  } catch {
    return null;
  }
}

export const firstCycleViewAtom = atom<View>(readInitialView());

/** Pantalla desde donde seguir: si ya lo terminó, empieza de nuevo. */
export function resumeScreen(progress: unknown, total: number): number {
  const { screen, status } = (progress ?? {}) as Partial<FirstCycleProgress>;
  if (status === "done" || !Number.isInteger(screen)) return 0;
  return screen > 0 && screen < total ? screen : 0;
}

/** Misión para seguir: la primera sin cumplir, empezando por las del ciclo. */
export function suggestedMission(completed: unknown): Mission | null {
  const done = validDone(completed);
  const pending = missions.filter(mission => !done.includes(mission.id));
  return pending.find(mission => mission.level === "seguimiento") ?? pending[0] ?? null;
}
