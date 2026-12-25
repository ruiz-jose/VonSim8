import { atom, useAtom, useAtomValue } from "jotai";
import { atomWithStorage } from "jotai/utils";

import { store } from "@/lib/jotai";
import { isReplaying } from "@/lib/replay-mode";

import { defaultSettings, Settings, settingsSchema } from "./schema";

export * from "./consts";
export type { Settings } from "./schema";

export const settingsAtom = atomWithStorage<Settings>(
  "vonsim-settings",
  defaultSettings,
  {
    getItem(key, initialValue) {
      try {
        const storedValue = localStorage.getItem(key);
        return settingsSchema.parse(JSON.parse(storedValue ?? ""));
      } catch {
        return initialValue;
      }
    },
    setItem(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
    removeItem(key) {
      localStorage.removeItem(key);
    },
    subscribe(key, callback, initialValue) {
      const listener = (e: StorageEvent) => {
        if (e.storageArea === localStorage && e.key === key) {
          let newValue;
          try {
            newValue = settingsSchema.parse(JSON.parse(e.newValue ?? ""));
          } catch {
            newValue = initialValue;
          }
          callback(newValue);
        }
      };

      window?.addEventListener("storage", listener);
      return () => window?.removeEventListener("storage", listener);
    },
  },
  { getOnInit: true },
);

export const getSettings = () => {
  const settings = store.get(settingsAtom);
  // Al rehacer la ejecución para retroceder un paso, todo ocurre sin animaciones
  return isReplaying() ? { ...settings, animations: false } : settings;
};

export const useSettings = () => useAtom(settingsAtom);

const showInstructionCycleAtom = atom(get => get(settingsAtom).showCyclePanel);
export const useShowInstructionCycle = () => useAtomValue(showInstructionCycleAtom);

const showStatsCPUAtom = atom(get => get(settingsAtom).showStatsCPU);
export const useShowStatsCPU = () => useAtomValue(showStatsCPUAtom);

const languageAtom = atom(get => get(settingsAtom).language);
export const useLanguage = () => useAtomValue(languageAtom);

const flagsVisibilityAtom = atom(get => get(settingsAtom).flagsVisibility);
export const useFlagsVisibility = () => useAtomValue(flagsVisibilityAtom);

const syntaxAtom = atom(get => get(settingsAtom).syntax);
export const useSyntax = () => useAtomValue(syntaxAtom);

const editorFontSizeAtom = atom(get => get(settingsAtom).editorFontSize);
export const useEditorFontSize = () => useAtomValue(editorFontSizeAtom);

const dataOnLoadAtom = atom(get => get(settingsAtom).dataOnLoad);
export const useDataOnLoad = () => useAtomValue(dataOnLoadAtom);

const devicesAtom = atom(get => get(settingsAtom).devices);
export const useDevices = () => useAtomValue(devicesAtom);

const speedsAtom = atom(get => {
  const settings = get(settingsAtom);
  return {
    simulationSpeed: settings.simulationSpeed,
    clock: settings.clockSpeed,
    printer: settings.printerSpeed,
  };
});
export const useSpeeds = () => useAtomValue(speedsAtom);

const filtersAtom = atom(get => {
  const settings = get(settingsAtom);

  return [
    `brightness(${settings.filterBightness})`,
    `contrast(${settings.filterContrast})`,
    `invert(${settings.filterInvert ? 1 : 0})`,
    `saturate(${settings.filterSaturation})`,
  ]
    .filter(Boolean)
    .join(" ");
});
export const useFilters = () => useAtomValue(filtersAtom);
