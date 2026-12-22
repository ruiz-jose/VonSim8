import { type Ejemplo, type GrupoEjemplos, gruposEjemplos, numeroEjemplo } from "./groups";

/** Palabras de un texto, en minúsculas y sin tildes. */
function palabras(texto: string): string[] {
  return (
    texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .match(/[a-z0-9]+/g) ?? []
  );
}

/** Código del programa sin comentarios ni textos entre comillas. */
function soloCodigo(contenido: string): string {
  return contenido.replace(/"[^"\n]*"/g, " ").replace(/;.*$/gm, " ");
}

const indice = new Map<string, string[]>(
  gruposEjemplos.flatMap(grupo =>
    grupo.ejemplos.map((e): [string, string[]] => [
      e.filename,
      palabras(
        [
          numeroEjemplo.get(e.filename),
          e.nombre,
          e.resumen,
          grupo.titulo,
          soloCodigo(e.contenido),
        ].join(" "),
      ),
    ]),
  ),
);

function coincide(ejemplo: Ejemplo, buscadas: string[]): boolean {
  const propias = indice.get(ejemplo.filename) ?? [];
  // Un número busca el ejemplo con ese número exacto ("1" no trae el 10 ni el 11)
  return buscadas.every(b =>
    /^\d+$/.test(b)
      ? String(numeroEjemplo.get(ejemplo.filename)) === b
      : propias.some(p => p.startsWith(b)),
  );
}

/**
 * Grupos con los ejemplos que coinciden con lo que escribió el alumno: por
 * número, nombre, tema o instrucción que usa el programa (MUL, CALL, OUT…).
 */
export function buscarEjemplos(texto: string): GrupoEjemplos[] {
  const buscadas = palabras(texto);
  if (buscadas.length === 0) return gruposEjemplos;
  return gruposEjemplos
    .map(g => ({ ...g, ejemplos: g.ejemplos.filter(e => coincide(e, buscadas)) }))
    .filter(g => g.ejemplos.length > 0);
}
