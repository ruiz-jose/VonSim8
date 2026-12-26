import type { Byte } from "@vonsim/common/byte";

export type HandshakeStatus = "busy" | "ready" | "interrupt";

/**
 * Qué significa el registro STATE para el programa:
 * - busy: el buffer de la impresora está lleno, hay que esperar.
 * - interrupt: hay lugar y, como el bit 7 está en 1, lo avisa por IRQ2.
 * - ready: hay lugar; el programa se entera leyendo STATE.
 */
export function handshakeStatus(state: Byte<8>, hasPIC: boolean): HandshakeStatus {
  if (state.bit(0)) return "busy";
  return state.bit(7) && hasPIC ? "interrupt" : "ready";
}
