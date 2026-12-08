import { IOAddress } from "@vonsim/common/address";
import { useAtomValue } from "jotai";

import { Register } from "@/computer/shared/Register";
import { outputLayout } from "@/computer/simple-outputs/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { trafficLightAtom } from "./state";

// Colores fijos: el semáforo se ve igual en modo claro y oscuro (como la pantalla)
const LIGHTS = [
  { bit: 0, key: "red", on: "#ef4444", off: "#3b1414" },
  { bit: 1, key: "yellow", on: "#facc15", off: "#3a3110" },
  { bit: 2, key: "green", on: "#22c55e", off: "#0f3019" },
] as const;

/**
 * Semáforo en el puerto 50h: bit 0 = rojo, bit 1 = amarillo, bit 2 = verde.
 * No necesita configuración: lo que escribe OUT 50h se ve al instante.
 */
export function TrafficLight() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const value = useAtomValue(trafficLightAtom);

  if (!devices.trafficLight) return null;

  const { left, top } = outputLayout("trafficLight", devices);

  return (
    <div
      className="absolute z-10 h-min w-[240px] rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left, top }}
      data-testid="traffic-light"
    >
      <span className="block size-min whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
        {translate("computer.traffic-light.name")}
      </span>

      <div className="flex items-start justify-between gap-3 px-4 pb-4 pt-3">
        <div className="mt-4">
          <Register
            name="PORT"
            title={IOAddress.format(0x50)}
            valueAtom={trafficLightAtom}
            springs="trafficLight.PORT"
          />
        </div>

        <div className="flex flex-col gap-1.5 rounded-2xl p-2" style={{ background: "#1c1917" }}>
          {LIGHTS.map(light => {
            const on = value.bit(light.bit);
            return (
              <div
                key={light.bit}
                className="relative flex items-center"
                title={`bit ${light.bit}: ${translate(`computer.traffic-light.${light.key}`)}`}
                data-testid={`traffic-light-${light.key}`}
                data-on={on}
              >
                <span className="absolute -left-6 font-mono text-xs text-stone-400">
                  {light.bit}
                </span>
                <div
                  className="size-8 rounded-full transition-all duration-150"
                  style={{
                    background: on ? light.on : light.off,
                    boxShadow: on ? `0 0 16px 4px ${light.on}` : "inset 0 2px 4px #0008",
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
