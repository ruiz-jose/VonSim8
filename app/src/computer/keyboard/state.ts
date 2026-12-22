import { charToDecimal } from "@vonsim/common/ascii";
import { atom } from "jotai";

/** Última tecla que recibió el programa, o "" si todavía no recibió ninguna. */
export const lastKeyAtom = atom("");

/** El alumno ocultó el popup para ver la computadora mientras el programa espera. */
export const popupMinimizedAtom = atom(false);

/** Nombre legible de un carácter que no se ve (espacio, Intro…). */
export function keyName(char: string): string {
  if (char === "\n") return "Intro";
  if (char === "\b") return "⌫";
  if (char === "\t") return "Tab";
  if (char === " ") return "␣";
  return char;
}

/** Código ASCII como se escribe en el simulador, por ejemplo `61h`. */
export function keyCode(char: string): string {
  return `${(charToDecimal(char) ?? 0).toString(16).toUpperCase().padStart(2, "0")}h`;
}

/**
 * Carácter que corresponde a una tecla del teclado físico, o null si esa tecla
 * no se le puede dar al programa (F4, flechas, atajos, símbolos fuera de 8 bits).
 */
export function charFromPhysicalKey(
  event: Pick<KeyboardEvent, "key" | "ctrlKey" | "altKey" | "metaKey" | "getModifierState">,
): string | null {
  // AltGr se informa como Ctrl+Alt en Windows, pero sirve para escribir (@, #, …)
  const altGraph = event.getModifierState("AltGraph");
  if (event.metaKey || ((event.ctrlKey || event.altKey) && !altGraph)) return null;
  if (event.key === "Enter") return "\n";
  if (event.key === "Backspace") return "\b";
  if (event.key.length !== 1 || charToDecimal(event.key) === null) return null;
  return event.key;
}
