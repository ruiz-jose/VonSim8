import { chipSelectTargetAtom } from "@/computer/bus/state";
import { turnLineOn } from "@/computer/shared/animate";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";

/**
 * El bloque "Chip select" se dibuja solo cuando hay algún módulo de E/S conectado
 * (misma condición que `devices.hasIOBus` en useSimulation).
 */
export function isChipSelectVisible(): boolean {
  const devices = getSettings().devices;
  return Boolean(
    devices.pic ||
      devices.pio !== null ||
      devices.handshake !== null ||
      devices.trafficLight ||
      devices.sevenSegment ||
      devices.screen ||
      devices.keyboard ||
      devices.pixelDisplay ||
      devices.dma,
  );
}

/**
 * Acceso a memoria con el Chip select a la vista: la señal viaja por la línea
 * "mem" hasta la memoria, al mismo tiempo que la dirección. Se apaga en bus:reset.
 */
export async function selectMemoryChip(): Promise<void> {
  if (!isChipSelectVisible()) return;
  store.set(chipSelectTargetAtom, "mem");
  await turnLineOn("bus.mem", 1);
}
