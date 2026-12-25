import type { Language } from "@vonsim/common/i18n";
import { z } from "zod";

import { DATA_ON_LOAD_VALUES, DEVICE_IDS, LANGUAGES, SYNTAXES } from "./consts";

export const settingsSchema = z.object({
  /**
   * Show or hide the "Ciclo de instrucción" panel.
   * Visible by default: it is the main aid to follow each step of the CPU.
   * (Renamed from `showInstructionCycle`, which defaulted to hidden, so that
   * saved settings don't keep it hidden.)
   */
  showCyclePanel: z.boolean().catch(true),

  /**
   * Modo práctica del panel del ciclo: antes de mostrar cada paso, pregunta
   * qué hizo la CPU.
   */
  practiceMode: z.boolean().catch(false),

  /**
   * Mostrar el panel "Pila" (solo aparece si el programa usa la pila).
   * Oculto por defecto: se activa desde la Configuración.
   * (Antes era `showStackPanel`, visible por defecto; se renombró para que las
   * configuraciones ya guardadas no lo dejen visible.)
   */
  stackPanelVisible: z.boolean().catch(false),

  /**
   * Mostrar el panel "Interrupción paso a paso" (solo aparece con el PIC).
   */
  showPicJourney: z.boolean().catch(true),

  /**
   * Mostrar el valor que viaja por los buses durante cada animación
   * (por ejemplo "0A" moviéndose de MBR a AL).
   */
  showBusValues: z.boolean().catch(true),

  /**
   * Show the "explain this line" card when hovering (or tapping) an
   * instruction in the editor.
   */
  explainLines: z.boolean().catch(true),

  /**
   * Show or hide the CPU statistics.
   * Controls whether the CPU statistics are visible in the UI.
   */
  showStatsCPU: z.boolean().catch(false),

  /**
   * Interface language.
   */
  language: z.enum(LANGUAGES).catch(getDefaultLanguage),

  /**
   * Sintaxis del lenguaje ensamblador. Para cambiarla usar `changeSyntax`, que
   * también convierte el programa abierto.
   */
  syntax: z.enum(SYNTAXES).catch("masm"),

  /**
   * Font size of the editor. Default is 14.
   */
  editorFontSize: z.number().int().min(8).max(64).catch(14),

  /**
   * Value of data on load.
   */
  dataOnLoad: z.enum(DATA_ON_LOAD_VALUES).catch("clean"),

  /** Dispositivos que usa el programa: se muestran solos. */
  programDevices: z.array(z.enum(DEVICE_IDS)).catch([]),

  /** Dispositivos que se dejaron siempre a la vista desde la Configuración. */
  pinnedDevices: z.array(z.enum(DEVICE_IDS)).catch([]),

  /**
   * Value of {@link ComputerOptions.devices}.
   * Se calcula a partir de las dos listas de arriba (ver computer/device-settings.ts).
   */
  devices: z
    .object({
      keyboard: z.boolean().catch(false),
      screen: z.boolean().catch(false),
      pic: z.boolean(),
      pio: z.enum(["switches-and-leds", "printer"]).nullable(),
      handshake: z.enum(["printer"]).nullable(),
      trafficLight: z.boolean().catch(false),
      sevenSegment: z.boolean().catch(false),
      pixelDisplay: z.boolean().catch(false),
      dma: z.boolean().catch(false),
      /** Mostrar el Timer y el reloj junto al PIC (un programa que solo usa el DMA no los necesita). */
      timer: z.boolean().catch(true),
    })
    .catch({ keyboard: false, screen: false, pic: false, pio: null, handshake: null }),

  /**
   * Disable animations for faster running. Only affects animations affected
   * by the simulation speed (e.g. the cpu). Other animations (like the clock
   * tick and the printer "printing bar") will run normally.
   */
  animations: z.boolean().catch(true),

  /**
   * Unified simulation speed in Hz.
   * Controls both animation timing and CPU statistics.
   * Maps to ms per execution unit as: 1000 / simulationSpeed
   *   1 Hz  -> 1000 ms/cycle  (Muy lenta)
   *   2 Hz  ->  500 ms/cycle  (Lenta)
   *   4 Hz  ->  250 ms/cycle  (Normal)
   *  10 Hz  ->  100 ms/cycle  (Rapida)
   */
  simulationSpeed: z.union([z.literal(1), z.literal(2), z.literal(4), z.literal(10)]).catch(4),

  /**
   * This property states how many milliseconds takes for the clock to tick.
   */
  clockSpeed: z.number().min(100).max(1000).catch(1000),

  /**
   * This property states how many milliseconds units takes for the printer
   * to print a character.
   */
  printerSpeed: z.number().min(500).max(5000).catch(5000),

  /**
   * Mostrar una frase corta con el rol de IP, IR, MAR y MBR en el diagrama de la CPU.
   */
  showRegisterRoles: z.boolean().catch(true),

  /**
   * Flags visibility setting.
   * Controls which flags are visible in the ALU.
   */
  flagsVisibility: z.enum(["CF_ZF", "SF_OF_CF_ZF", "IF_CF_ZF", "IF_SF_OF_CF_ZF"]).catch("CF_ZF"),

  /**
   * CSS filter applied to the page.
   */
  filterBightness: z.number().min(0).catch(1),
  filterContrast: z.number().min(0).catch(1),
  filterInvert: z.boolean().catch(false),
  filterSaturation: z.number().min(0).catch(1),
});

export type Settings = z.infer<typeof settingsSchema>;

// Returns an object with default values (`.catch()`)
export const defaultSettings = settingsSchema.parse({ animations: false });

function getDefaultLanguage(): Language {
  // Return browser default language
  const userLang = navigator.language.toLowerCase();
  for (const lang of LANGUAGES) {
    if (userLang.startsWith(lang)) return lang;
  }
  return "en";
}
