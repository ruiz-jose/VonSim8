import clsx from "clsx";
import { useAtomValue } from "jotai";

import { EducationalTooltip } from "@/components/EducationalTooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { animated, getSpring } from "@/computer/shared/springs";
import type { AnyByteAtom } from "@/computer/shared/types";
import { useChangeHighlight } from "@/hooks/useChangeHighlight";
import { useTranslate } from "@/lib/i18n";

import type { CpuPart } from "./active-parts";
import { registerAtoms } from "./state";

export type CpuRegisterName = Exclude<CpuPart, "ALU">;

type Tone = { border: string; name: string };

/**
 * Color de cada registro según lo que guarda, igual que en los buses y en la
 * memoria: datos en verde, direcciones en azul, IP en rojo y SP en amarillo.
 */
const DATA: Tone = { border: "border-mantis-500", name: "bg-mantis-800 text-mantis-200" };
const TEMPORAL: Tone = { border: "border-cyan-500", name: "bg-cyan-900 text-cyan-200" };

const TONES: Record<CpuRegisterName, Tone> = {
  AL: DATA,
  BL: DATA,
  CL: DATA,
  DL: DATA,
  MBR: DATA,
  id: TEMPORAL,
  ri: TEMPORAL,
  MAR: { border: "border-blue-500", name: "bg-blue-900 text-blue-200" },
  IR: { border: "border-indigo-400", name: "bg-indigo-900 text-indigo-200" },
  IP: { border: "border-red-500", name: "bg-red-900 text-red-200" },
  SP: { border: "border-yellow-400", name: "bg-yellow-900 text-yellow-200" },
};

/**
 * Registro de la CPU: a la izquierda el nombre y a la derecha el valor.
 *
 * Mide 64x32 y los buses entran y salen por el medio de sus lados: si cambia
 * el tamaño o la posición, actualizar también component-mask.tsx.
 */
export function CpuRegister({
  name,
  className,
  dimmed = false,
}: {
  name: CpuRegisterName;
  /** Posición en el diagrama. */
  className: string;
  /** No participa del paso en curso. */
  dimmed?: boolean;
}) {
  const translate = useTranslate();
  const { low } = useAtomValue(registerAtoms[name] as AnyByteAtom);
  const changed = useChangeHighlight(Number(low));
  const tone = TONES[name];
  const value = low.toString("hex");

  return (
    <div
      className={clsx(
        "absolute transition-[opacity,filter] duration-300",
        dimmed && "opacity-30 saturate-50",
        className,
      )}
      data-tour={`register-${name}`}
    >
      <Popover>
        <PopoverTrigger asChild>
          <animated.button
            type="button"
            data-changed={changed ? "true" : undefined}
            title={`Registro ${name}${changed ? " (cambió en el último paso)" : ""}`}
            aria-label={`Registro ${name}: ${value}${changed ? ", cambió en el último paso" : ""}`}
            className={clsx(
              "relative flex h-8 w-16 cursor-pointer items-stretch rounded-[10px] border-2 bg-stone-800 font-mono leading-none transition-[transform,box-shadow] duration-200 hover:scale-105",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mantis-300",
              changed
                ? "shadow-[0_0_12px_3px_rgba(252,211,77,0.5)] ring-2 ring-amber-300"
                : "shadow-md",
              tone.border,
            )}
            style={getSpring(`cpu.${name}`)}
          >
            <span
              className={clsx(
                "flex w-[25px] shrink-0 items-center justify-center rounded-l-[7px] font-bold",
                name.length > 2 ? "text-[10px]" : "text-xs",
                tone.name,
              )}
            >
              {name}
            </span>
            <span className="flex flex-1 items-center justify-center">
              <span data-value-anchor={`cpu.${name}`} className="text-xl font-bold text-stone-50">
                {value}
              </span>
            </span>
            {changed && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-1.5 -top-1.5 size-3 rounded-full border-2 border-stone-900 bg-amber-300"
              />
            )}
          </animated.button>
        </PopoverTrigger>

        <PopoverContent className="w-60">
          <div className="flex items-center justify-between px-4 py-2">
            <p className="font-medium text-white">Registro {name}</p>
            <EducationalTooltip concept="register" level="beginner">
              <span className="text-xs text-mantis-400">💡</span>
            </EducationalTooltip>
          </div>
          <hr className="border-stone-600" />
          <ul className="px-4 py-2 text-sm">
            {(["hex", "bin", "uint", "int", "safe-ascii"] as const).map(rep => (
              <li key={rep}>
                <b className="font-medium">{translate(`generics.byte-representation.${rep}`)}</b>:{" "}
                <span className="font-mono text-mantis-400">{low.toString(rep)}</span>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  );
}
