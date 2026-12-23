import { useSyncExternalStore } from "react";

export const PORTRAIT_QUERY = "(max-width: 640px)";
/**
 * Celular acostado: ancho pero muy bajo, y se usa con el dedo. El ancho mínimo
 * deja afuera al celular vertical con el teclado abierto, y el máximo a las tablets.
 */
export const LANDSCAPE_QUERY =
  "(min-width: 560px) and (max-width: 960px) and (max-height: 500px) and (pointer: coarse)";

export type PhoneMode = "portrait" | "landscape" | null;

const QUERIES = [PORTRAIT_QUERY, LANDSCAPE_QUERY];
const matches = (query: string) => window.matchMedia?.(query)?.matches === true;

function phoneMode(): PhoneMode {
  if (matches(LANDSCAPE_QUERY)) return "landscape";
  return matches(PORTRAIT_QUERY) ? "portrait" : null;
}

function subscribe(onChange: () => void) {
  const lists = QUERIES.map(query => window.matchMedia?.(query)).filter(Boolean);
  lists.forEach(list => list.addEventListener("change", onChange));
  return () => lists.forEach(list => list.removeEventListener("change", onChange));
}

/**
 * Cómo se está usando el celular, o null en la compu y en tablets. Las dos
 * consultas se leen juntas: por separado, al girar habría un instante en que
 * ninguna se cumple y la app se rearmaría como en la compu, perdiendo la pestaña
 * abierta y el historial del editor.
 */
export function usePhone(): PhoneMode {
  return useSyncExternalStore(subscribe, phoneMode);
}

/** Lo mismo, para consultar una vez fuera de React. */
export const isPhone = () => phoneMode() !== null;
