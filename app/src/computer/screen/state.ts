import { Byte } from "@vonsim/common/byte";
import type { ComputerState } from "@vonsim/simulator";
import { atom } from "jotai";

import { store } from "@/lib/jotai";

/** Texto que se ve (la memoria de video de la pantalla) */
export const screenAtom = atom("");
/** Último carácter que recibió el puerto 52h */
export const screenPortAtom = atom(Byte.zero(8));

export function resetScreenState(computer: ComputerState) {
  const screen = computer.io.screen as { port: number; output: string } | null | undefined;
  store.set(screenAtom, screen?.output ?? "");
  store.set(screenPortAtom, Byte.fromUnsigned(screen?.port ?? 0, 8));
}
