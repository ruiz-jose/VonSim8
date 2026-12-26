import clsx from "clsx";
import { useAtomValue } from "jotai";

import { BitPanel } from "@/computer/pio/BitPanel";
import { LEDS_TOP } from "@/computer/pio/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { ledsAtom } from "./state";

/** Las 8 luces del puerto B del PIO: se prende la que recibe un 1. */
export function Leds() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const value = useAtomValue(ledsAtom);

  if (!devices.leds) return null;

  return (
    <BitPanel
      name={translate("computer.leds.name")}
      hint={translate("computer.leds.hint")}
      value={value}
      top={LEDS_TOP}
      testId="leds"
    >
      {(bit, on) => (
        <div
          className="flex flex-col items-center"
          title={translate(`computer.leds.${on ? "on" : "off"}`, bit)}
          data-testid={`led-${bit}`}
          data-on={on}
        >
          <span className="text-xs leading-4 text-stone-400">{bit}</span>
          {/* Colores fijos: la luz se ve igual en modo claro y oscuro (como el semáforo) */}
          <span
            className="my-1 block size-8 rounded-full border-2 transition-all duration-150"
            style={
              on
                ? {
                    borderColor: "#16a34a",
                    background: "radial-gradient(circle at 35% 30%, #f0fdf4, #4ade80 45%, #22c55e)",
                    boxShadow: "0 0 14px 4px #22c55eb3",
                  }
                : {
                    borderColor: "#44403c",
                    background: "radial-gradient(circle at 35% 30%, #4b6353, #1d3325 55%)",
                  }
            }
          />
          <span
            className={clsx(
              "font-mono text-sm leading-4",
              on ? "font-bold text-mantis-300" : "text-stone-400",
            )}
          >
            {on ? 1 : 0}
          </span>
        </div>
      )}
    </BitPanel>
  );
}
