import type { Byte } from "@vonsim/common/byte";

export type PortStatus = {
  /** Cuántos bits están configurados en el sentido que necesita el dispositivo */
  connected: number;
  /** Hay algún 1 que no pasa porque su bit está configurado al revés */
  blocked: boolean;
};

/** El bit pasa entre el PIO y su dispositivo: 1 = entrada (llaves), 0 = salida (luces). */
export function bitPasses(config: Byte<8>, bit: number, device: "input" | "output"): boolean {
  return config.bit(bit) === (device === "input");
}

/**
 * Qué deja pasar un puerto según su registro de configuración (CA o CB).
 * `signal` son las llaves en el puerto A y PB en el puerto B.
 */
export function portStatus(
  config: Byte<8>,
  signal: Byte<8>,
  device: "input" | "output",
): PortStatus {
  let connected = 0;
  let blocked = false;
  for (let bit = 0; bit < 8; bit++) {
    if (bitPasses(config, bit, device)) connected++;
    else if (signal.bit(bit)) blocked = true;
  }
  return { connected, blocked };
}
