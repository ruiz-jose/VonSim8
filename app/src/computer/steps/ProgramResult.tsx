import { useAtomValue } from "jotai";

import { hex } from "@/computer/cpu/alu-format";
import { dataAddressesAtom, memoryAtom } from "@/computer/memory/state";

import { changedVariables } from "./changed-variables";

const MAX_SHOWN = 4;

/** Al terminar el programa: las variables que cambiaron, aunque su celda no esté a la vista. */
export function ProgramResult() {
  const variables = changedVariables(useAtomValue(dataAddressesAtom), useAtomValue(memoryAtom));
  if (variables.length === 0) return null;
  const hidden = variables.length - MAX_SHOWN;

  return (
    <p
      data-testid="program-result"
      className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-stone-200"
    >
      En la memoria cambió
      {variables.slice(0, MAX_SHOWN).map(({ name, before, after }) => (
        <span
          key={name}
          className="whitespace-nowrap rounded-md bg-stone-800 px-1.5 py-0.5 font-mono font-bold text-stone-50"
        >
          {name}: {hex(before)}h → {hex(after)}h
        </span>
      ))}
      {hidden > 0 && <span>y {hidden} más</span>}
    </p>
  );
}
