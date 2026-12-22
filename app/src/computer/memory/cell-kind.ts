import type { ContentKind } from "@/computer/shared/kind-colors";

import { isVectorAddress } from "./interrupt-vector";
import { stackRoleAt } from "./stack";
import type { ProgramAddress } from "./state";

type DataAddress = { address: number; label: string | null };

const COLUMNS = 16;

/** Cómo se dibuja una celda según lo que guarda. */
export type CellLayout = {
  /** Tipo de contenido (define el color), o null si el programa no la usa. */
  kind: ContentKind | null;
  /** Instrucción u operando guardado en la celda. */
  program: ProgramAddress | null;
  /** Nombre de la variable, si la celda es su primer byte. */
  dataLabel: string | null;
  /** Byte de una variable de varios bytes: distancia al primero (1, 2...). */
  dataOffset: number;
  /** Se dibuja unida a la celda anterior / siguiente (misma instrucción o variable). */
  joinedBefore: boolean;
  joinedAfter: boolean;
  /** Primer byte de la instrucción o variable, y cuántos bytes ocupa. */
  start: number;
  size: number;
};

/**
 * Clasifica las 256 celdas. Los bytes de una misma instrucción (o de una misma
 * variable) quedan unidos, para que se vea de un vistazo cuántos bytes ocupa.
 */
export function layoutCells({
  programAddresses,
  dataAddresses,
  showInterruptVector,
  sp,
}: {
  programAddresses: ProgramAddress[];
  dataAddresses: DataAddress[];
  showInterruptVector: boolean;
  /** Valor de SP, o null si el programa no usa la pila. */
  sp: number | null;
}): CellLayout[] {
  const program = new Map<number, ProgramAddress>();
  // El primero gana: el programa del alumno está antes que las rutinas del sistema
  for (const entry of programAddresses) {
    if (!program.has(entry.address)) program.set(entry.address, entry);
  }
  const data = new Map<number, string | null>();
  for (const entry of dataAddresses) {
    if (!data.has(entry.address)) data.set(entry.address, entry.label || null);
  }

  const cells: CellLayout[] = [];
  for (let address = 0; address < 256; address++) {
    const entry = program.get(address) ?? null;
    let kind: ContentKind | null = null;
    if (sp !== null && stackRoleAt(address, sp)) kind = "stack";
    else if (entry) kind = entry.system ? "io" : "code";
    else if (showInterruptVector && isVectorAddress(address)) kind = "io";
    else if (data.has(address)) kind = "data";

    const previous = cells[address - 1];
    const dataLabel = kind === "data" ? (data.get(address) ?? null) : null;
    const continuesInstruction =
      (kind === "code" || kind === "io") &&
      !!entry &&
      !entry.mnemonic &&
      !!previous?.program &&
      previous.kind === kind;
    const continuesData = kind === "data" && !dataLabel && previous?.kind === "data";

    const joinedBefore = continuesInstruction || continuesData;
    if (joinedBefore) previous.joinedAfter = true;
    cells.push({
      kind,
      program: entry,
      dataLabel,
      dataOffset: continuesData ? previous.dataOffset + 1 : 0,
      joinedBefore,
      joinedAfter: false,
      start: joinedBefore ? previous.start : address,
      size: 1,
    });
  }
  // El tamaño del bloque se conoce recién al llegar a su último byte
  for (let address = 255; address >= 0; address--) {
    const cell = cells[address];
    cell.size = cell.joinedAfter ? cells[address + 1].size : address - cell.start + 1;
  }
  return cells;
}

/** La unión con la celda siguiente se dibuja solo si están en la misma fila. */
export function hasBridge(address: number, cell: CellLayout, columns = COLUMNS) {
  return cell.joinedAfter && address % columns !== columns - 1;
}
