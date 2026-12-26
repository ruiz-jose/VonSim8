import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

export const switchesAtom = atom(Byte.zero(8));

/** La última llave que se movió: es lo que viaja por el cable hacia el PIO. */
export const lastToggledAtom = atom(null as { index: number; on: boolean } | null);

export function resetSwitchesState(computer: ComputerState) {
  if (computer.io.switches === null) return;

  store.set(switchesAtom, Byte.fromUnsigned(computer.io.switches, 8));
}
