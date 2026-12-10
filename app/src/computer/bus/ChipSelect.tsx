import { useAtomValue } from "jotai";

import { chipSelectTargetAtom } from "@/computer/bus/state";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

export function ChipSelect() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const target = useAtomValue(chipSelectTargetAtom);

  if (!devices.hasIOBus) return null;

  return (
    <div className="absolute left-[500px] top-[525px] z-40 h-[44px] w-[250px] rounded-lg border border-stone-600 bg-stone-900">
      <span className="block w-min whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-0.5 text-sm font-semibold text-white">
        {translate("computer.chip-select.name")}
      </span>
      {/* Componente elegido en el acceso actual (memoria o módulo de E/S) */}
      {target && (
        <span
          key={target}
          data-chip-select-target={target}
          className="absolute left-[100px] top-[4px] flex items-center gap-1 whitespace-nowrap rounded-md border border-red-400/70 bg-red-500/20 px-1.5 text-[11px] font-bold leading-4 text-red-300 duration-200 animate-in fade-in zoom-in-90"
        >
          <span aria-hidden>→</span>
          {translate(`computer.chip-select.target.${target}`)}
        </span>
      )}
    </div>
  );
}
