import { useEffect } from "react";

import { Switch } from "@/components/ui/Switch";
import { withPinnedDevice } from "@/computer/device-settings";
import { refreshProgramDevices, useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";
import { type DeviceId, useSettings } from "@/lib/settings";

type Device = { id: DeviceId; icon: string; ports: string };

type DeviceGroup = "text" | "lights" | "modules" | "interrupts";

const GROUPS: readonly { id: DeviceGroup; devices: readonly Device[] }[] = [
  {
    id: "text",
    devices: [
      { id: "keyboard", icon: "icon-[lucide--keyboard]", ports: "53h" },
      { id: "screen", icon: "icon-[lucide--monitor]", ports: "52h" },
    ],
  },
  {
    id: "lights",
    devices: [
      { id: "trafficLight", icon: "icon-[lucide--traffic-cone]", ports: "50h" },
      { id: "sevenSegment", icon: "icon-[lucide--hash]", ports: "51h" },
      { id: "pixelDisplay", icon: "icon-[lucide--grid-3x3]", ports: "70h – 78h" },
    ],
  },
  {
    id: "modules",
    devices: [
      { id: "switchesAndLeds", icon: "icon-[lucide--toggle-right]", ports: "PIO · 30h – 33h" },
      { id: "printer", icon: "icon-[lucide--printer]", ports: "Handshake · 40h – 41h" },
    ],
  },
  {
    id: "interrupts",
    devices: [
      { id: "pic", icon: "icon-[lucide--bell]", ports: "20h – 2Bh" },
      { id: "timer", icon: "icon-[lucide--timer]", ports: "10h – 11h" },
      { id: "dma", icon: "icon-[lucide--copy]", ports: "60h – 63h" },
    ],
  },
];

/**
 * Lista de todos los dispositivos. Los que usa el programa se muestran solos;
 * el interruptor deja cualquier otro siempre a la vista.
 */
export function DeviceSettings() {
  const translate = useTranslate();
  const [settings, setSettings] = useSettings();
  const { status } = useSimulation();
  const stopped = status.type === "stopped";

  // El programa pudo cambiar desde la última ejecución
  useEffect(() => {
    if (stopped) refreshProgramDevices();
  }, [stopped]);

  return (
    <div className="m-4" data-testid="device-settings">
      <p className="flex items-center gap-2 font-medium">
        <span className="icon-[lucide--monitor-smartphone] size-6" />
        {translate("settings.devices.label")}
      </p>
      <p className="mt-1 text-xs text-stone-400">
        {translate("settings.devices.description")}
        {!stopped && ` ${translate("settings.devices.stopFirst")}`}
      </p>

      {GROUPS.map(group => (
        <section key={group.id} aria-labelledby={`devices-${group.id}`}>
          <h4
            id={`devices-${group.id}`}
            className="mb-1.5 mt-4 px-1 text-xs font-semibold text-stone-300"
          >
            {translate(`settings.devices.groups.${group.id}`)}
          </h4>
          <ul className="divide-y divide-stone-600 rounded-xl border border-stone-600">
            {group.devices.map(({ id, icon, ports }) => {
              const name = translate(`settings.devices.names.${id}`);
              return (
                <li
                  key={id}
                  data-testid={`device-${id}`}
                  className="flex min-h-14 items-center gap-3 px-3 py-2"
                >
                  <span className={`${icon} size-5 shrink-0 text-mantis-400`} aria-hidden="true" />
                  <div className="min-w-0 grow">
                    <p className="font-medium leading-tight">{name}</p>
                    <p className="mt-0.5 text-xs text-stone-400">
                      {ports}
                      {id === "timer" && ` · ${translate("settings.devices.needsPIC")}`}
                    </p>
                  </div>
                  {settings.programDevices.includes(id) ? (
                    <span className="shrink-0 rounded-full border border-mantis-400 px-2.5 py-1 text-xs font-semibold text-mantis-400">
                      {translate("settings.devices.used")}
                    </span>
                  ) : (
                    <Switch
                      aria-label={translate("settings.devices.alwaysShow", name)}
                      disabled={!stopped}
                      checked={settings.pinnedDevices.includes(id)}
                      onCheckedChange={value =>
                        setSettings(prev => withPinnedDevice(prev, id, value))
                      }
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
