import type { DataAddress } from "@/computer/memory/state";

export type ChangedVariable = { name: string; before: number; after: number };

/**
 * Variables cuyo valor en la memoria ya no es el que tenían al empezar. Los
 * elementos de una tabla que no tienen nombre propio se nombran por su
 * posición: "tabla+2".
 */
export function changedVariables(
  data: readonly DataAddress[],
  memory: readonly { unsigned: number }[],
): ChangedVariable[] {
  let label: string | null = null;
  let start = 0;
  return data.flatMap(({ address, label: ownLabel, value }) => {
    if (ownLabel) {
      label = ownLabel;
      start = address;
    }
    const after = memory[address].unsigned;
    if (label === null || value === after) return [];
    const offset = address - start;
    return [{ name: offset === 0 ? label : `${label}+${offset}`, before: value, after }];
  });
}
