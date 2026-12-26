import * as SwitchPrimitives from "@radix-ui/react-switch";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { BitPanel } from "@/computer/pio/BitPanel";
import { SWITCHES_TOP } from "@/computer/pio/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { switchesAtom } from "./state";

/** Las 8 llaves del puerto A del PIO: arriba vale 1, abajo vale 0. */
export function Switches() {
  const translate = useTranslate();
  const { dispatch, devices } = useSimulation();
  const value = useAtomValue(switchesAtom);

  if (!devices.switches) return null;

  return (
    <BitPanel
      name={translate("computer.switches.name")}
      hint={translate("computer.switches.hint")}
      value={value}
      top={SWITCHES_TOP}
      testId="switches"
    >
      {(bit, on) => (
        // Se toca toda la columna, no solo la palanca
        <SwitchPrimitives.Root
          checked={on}
          onCheckedChange={() => dispatch("switch.toggle", bit)}
          aria-label={translate("computer.switches.switch", bit)}
          className="group flex w-full max-w-11 cursor-pointer touch-manipulation flex-col items-center rounded-md pb-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mantis-300"
        >
          <span className="text-xs leading-4 text-stone-400">{bit}</span>
          <span
            className={clsx(
              "relative block h-10 w-6 rounded-full border transition-colors",
              on
                ? "border-mantis-400 bg-mantis-600"
                : "border-stone-600 bg-stone-800 group-hover:border-stone-400",
            )}
          >
            <span
              className={clsx(
                "absolute left-0.5 block size-[18px] rounded-full bg-[#fff] shadow-md ring-1 ring-stone-600/50 transition-[top] duration-150",
                on ? "top-0.5" : "top-[18px]",
              )}
            />
          </span>
          <BitValue on={on} />
        </SwitchPrimitives.Root>
      )}
    </BitPanel>
  );
}

function BitValue({ on }: { on: boolean }) {
  return (
    <span
      className={clsx(
        "mt-0.5 font-mono text-sm leading-4",
        on ? "font-bold text-mantis-300" : "text-stone-400",
      )}
    >
      {on ? 1 : 0}
    </span>
  );
}
