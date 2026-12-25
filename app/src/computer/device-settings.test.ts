import { describe, expect, it, vi } from "vitest";

import { DEVICE_IDS } from "@/lib/settings/consts";
import { defaultSettings } from "@/lib/settings/schema";

import { withDevices, withPinnedDevice, withProgramNeeds } from "./device-settings";
import { detectProgramNeeds } from "./simple-view";

vi.unmock("@/lib/settings");

const nothing = detectProgramNeeds([]);

describe("dispositivos que se muestran", () => {
  it("son los que usa el programa más los fijados en la Configuración", () => {
    let settings = withPinnedDevice(defaultSettings, "trafficLight", true);
    settings = withProgramNeeds(settings, { ...nothing, screen: true });
    expect(settings.devices).toMatchObject({ screen: true, trafficLight: true, keyboard: false });

    // Otro programa: se va la pantalla y queda el fijado
    settings = withProgramNeeds(settings, { ...nothing, printer: true });
    expect(settings.programDevices).toEqual(["printer"]);
    expect(settings.devices).toMatchObject({
      screen: false,
      trafficLight: true,
      handshake: "printer",
    });
  });

  it("al apagar el interruptor sigue a la vista si el programa lo usa", () => {
    let settings = withPinnedDevice(defaultSettings, "dma", true);
    settings = withProgramNeeds(settings, { ...nothing, dma: true });
    settings = withPinnedDevice(settings, "dma", false);
    expect(settings.devices.dma).toBe(true);
    expect(withProgramNeeds(settings, nothing).devices.dma).toBe(false);
  });

  it("el Timer va siempre con el PIC, y el PIC puede ir solo", () => {
    const timer = withPinnedDevice(defaultSettings, "timer", true);
    expect(timer.pinnedDevices).toEqual(["pic", "timer"]);
    expect(withPinnedDevice(timer, "pic", false).pinnedDevices).toEqual([]);

    const pic = withPinnedDevice(defaultSettings, "pic", true);
    expect(pic.devices).toMatchObject({ pic: true, timer: false });
  });

  it("cada dispositivo de la lista se puede fijar", () => {
    const none = JSON.stringify(withDevices(defaultSettings).devices);
    for (const id of DEVICE_IDS) {
      expect(JSON.stringify(withPinnedDevice(defaultSettings, id, true).devices), id).not.toBe(
        none,
      );
    }
  });
});
