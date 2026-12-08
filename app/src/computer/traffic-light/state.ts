import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

/** Último valor escrito en el puerto */
export const trafficLightAtom = atom(Byte.zero(8));

export function resetTrafficLightState(computer: ComputerState) {
  const value = computer.io.trafficLight;
  store.set(trafficLightAtom, Byte.fromUnsigned(typeof value === "number" ? value : 0, 8));
}
