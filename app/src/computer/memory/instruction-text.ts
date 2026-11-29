/**
 * Texto de una instrucción tal como la escribió el alumno (ej. "MOV AL, x"),
 * para mostrarla en la memoria junto a la celda donde empieza.
 */
export function instructionText(code: string, position: { start: number; end: number }): string {
  return code.slice(position.start, position.end).replace(/\s+/g, " ").trim();
}

/**
 * El ensamblador guarda las etiquetas de código en mayúsculas y sin los dos
 * puntos. Se busca en el código la última aparición de "etiqueta:" antes de la
 * instrucción para mostrarla como la escribió el alumno (ej. "loop" y no "LOOP").
 * La etiqueta puede estar en la misma línea o en una línea anterior.
 */
export function originalCodeLabel(
  code: string,
  label: string | null,
  position: { start: number },
): string | null {
  if (!label) return null;
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(?:^|[^\\w])(${escaped})\\s*:`, "gi");
  const before = code.slice(0, position.start);
  let written: string | null = null;
  for (const match of before.matchAll(regex)) written = match[1];
  return written ?? label;
}
