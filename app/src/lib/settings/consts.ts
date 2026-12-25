export { SYNTAXES } from "@vonsim/assembler";
export { LANGUAGES } from "@vonsim/common/i18n";

/** Todos los dispositivos de E/S, en el orden en que se listan en la Configuración. */
export const DEVICE_IDS = [
  "keyboard",
  "screen",
  "trafficLight",
  "sevenSegment",
  "pixelDisplay",
  "switchesAndLeds",
  "printer",
  "pic",
  "timer",
  "dma",
] as const;
export type DeviceId = (typeof DEVICE_IDS)[number];

export const DATA_ON_LOAD_VALUES = ["randomize", "clean", "unchanged"] as const;
