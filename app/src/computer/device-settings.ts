import { DEVICE_IDS, type DeviceId, type Settings } from "@/lib/settings";

import { devicesForNeeds, type ProgramNeeds } from "./simple-view";

/**
 * Qué dispositivos se muestran: los que usa el programa (`programDevices`) más
 * los que se dejaron siempre a la vista desde la Configuración
 * (`pinnedDevices`). `settings.devices` es el resultado y no se modifica
 * directamente: siempre se calcula acá.
 */
type DeviceLists = Pick<Settings, "programDevices" | "pinnedDevices">;

export function withDevices(settings: Settings, changes: Partial<DeviceLists> = {}): Settings {
  const { programDevices, pinnedDevices } = { ...settings, ...changes };
  const shown = (id: DeviceId) => programDevices.includes(id) || pinnedDevices.includes(id);
  const needs = Object.fromEntries(DEVICE_IDS.map(id => [id, shown(id)])) as ProgramNeeds;
  return {
    ...settings,
    programDevices,
    pinnedDevices,
    // El Timer pide sus interrupciones por el PIC: no puede estar sin él
    devices: devicesForNeeds({ ...needs, pic: needs.pic || needs.timer }),
  };
}

/** Los dispositivos que usa el programa pasan a ser estos. */
export function withProgramNeeds(settings: Settings, needs: ProgramNeeds): Settings {
  return withDevices(settings, { programDevices: DEVICE_IDS.filter(id => needs[id]) });
}

/** Deja un dispositivo siempre a la vista, o vuelve a mostrarlo solo si el programa lo usa. */
export function withPinnedDevice(settings: Settings, id: DeviceId, pinned: boolean): Settings {
  const pins = new Set(settings.pinnedDevices);
  if (pinned) {
    pins.add(id);
    if (id === "timer") pins.add("pic");
  } else {
    pins.delete(id);
    if (id === "pic") pins.delete("timer");
  }
  return withDevices(settings, { pinnedDevices: DEVICE_IDS.filter(d => pins.has(d)) });
}
