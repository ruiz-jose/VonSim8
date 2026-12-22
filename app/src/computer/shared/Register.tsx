import clsx from "clsx";
import { useAtomValue } from "jotai";

import { EducationalTooltip } from "@/components/EducationalTooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { animated, getSpring, RegisterKey } from "@/computer/shared/springs";
import type { AnyByteAtom } from "@/computer/shared/types";
import { useChangeHighlight } from "@/hooks/useChangeHighlight";
import { useTranslate } from "@/lib/i18n";

export function Register({
  name,
  title,
  valueAtom,
  springs,
  emphasis = false,
  className,
}: {
  name: string;
  title?: string;
  valueAtom: AnyByteAtom;
  springs: RegisterKey;
  emphasis?: boolean;
  className?: string;
}) {
  const translate = useTranslate();
  const reg = useAtomValue(valueAtom);
  const low = reg.low;
  const changed = useChangeHighlight(Number(low));

  return (
    <Popover>
      <div className="relative">
        {title && (
          // Dirección del puerto: siempre adelante del recuadro del registro.
          // El "!" le gana al `[&_*]:z-20` que ponen los módulos de E/S a todos
          // sus hijos (sin él, el botón, que viene después, la tapaba).
          <span className="pointer-events-none absolute -left-1 -top-3 !z-30 rounded bg-mantis-700 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md">
            {title}
          </span>
        )}
        <PopoverTrigger asChild>
          <animated.button
            type="button"
            data-changed={changed ? "true" : undefined}
            title={`Registro ${name}${changed ? " (cambió en el último paso)" : ""}`}
            aria-label={`Registro ${name}: ${low.toString("hex")}${changed ? ", cambió en el último paso" : ""}`}
            className={clsx(
              "flex cursor-pointer items-center font-mono leading-none transition-opacity",
              // Contenedor del indicador de cambio (si no viene ya posicionado)
              !className?.includes("absolute") && "relative",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mantis-300",
              changed &&
                "!shadow-[0_0_14px_4px_rgba(252,211,77,0.55)] ring ring-amber-300 ring-offset-2 ring-offset-stone-900",
              "rounded-md border bg-stone-800 px-2 py-1",
              emphasis ? "border-mantis-400 text-lg" : "border-stone-600 text-base",
              className,
            )}
            style={getSpring(springs)}
          >
            {changed && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-2 z-40 size-3.5 rounded-full border-2 border-stone-900 bg-amber-300"
              />
            )}
            <span
              className={clsx(
                "mr-2 font-extrabold tracking-wide",
                // Agregar margen superior cuando hay título para evitar solapamiento
                title && "mt-2",
              )}
            >
              {name}
            </span>
            <span
              data-value-anchor={springs}
              className="rounded border border-stone-600 bg-stone-900 px-1 py-0.5 font-light text-white"
            >
              {low.toString("hex")}
            </span>
          </animated.button>
        </PopoverTrigger>
      </div>

      <PopoverContent className="w-60">
        <div className="px-4 py-2">
          <div className="flex items-center justify-between">
            <p className="font-medium text-white">Registro {name}</p>
            <EducationalTooltip concept="register" level="beginner">
              <span className="text-xs text-mantis-400">💡</span>
            </EducationalTooltip>
          </div>
        </div>
        <hr className="border-stone-600" />
        <ul className="px-4 py-2 text-sm">
          {(["hex", "bin", "uint", "int", "safe-ascii"] as const).map(rep => (
            <li key={rep}>
              <b className="font-medium">{translate(`generics.byte-representation.${rep}`)}</b>:{" "}
              <span className="font-mono text-mantis-400">{reg.low.toString(rep)}</span>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
