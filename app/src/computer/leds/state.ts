import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

export const ledsAtom = atom(Byte.zero(8));

/** Lo último que el PIO mandó a las luces: es lo que viaja por el cable. */
export const sentToLedsAtom = atom(null as Byte<8> | null);

export function resetLedsState(computer: ComputerState) {
  if (computer.io.leds === null) return;

  store.set(ledsAtom, Byte.fromUnsigned(computer.io.leds, 8));
}
