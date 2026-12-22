import { atomWithStorage } from "jotai/utils";

/** Archivos de los ejemplos que el alumno ya abrió; el último abierto va al final. */
export const openedExamplesAtom = atomWithStorage<string[]>("vonsim8-examples-opened", []);

/** Suma un ejemplo a los abiertos (o lo pasa al final si ya estaba). */
export function withOpened(opened: unknown, filename: string): string[] {
  return [...validOpened(opened).filter(f => f !== filename), filename];
}

/** Descarta lo que no sea una lista de textos (datos guardados rotos). */
export function validOpened(opened: unknown): string[] {
  return Array.isArray(opened) ? opened.filter((f): f is string => typeof f === "string") : [];
}
