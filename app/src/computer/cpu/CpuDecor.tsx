import clsx from "clsx";
import type { ReactNode } from "react";

import { useSettings } from "@/lib/settings";

/** Colores de cada bus, los mismos que usan las animaciones. */
export const BUS_COLORS = {
  address: { line: "bg-blue-500", base: "stroke-blue-500/30", label: "direcciones" },
  data: { line: "bg-mantis-400", base: "stroke-mantis-500/25", label: "datos" },
  control: { line: "bg-red-500", base: "stroke-red-500/35", label: "control" },
} as const;

/**
 * Zonas suaves de color que agrupan los componentes de la CPU por función,
 * cada una con su nombre. Se dibujan debajo de todo lo demás.
 */
export function CpuZones({ showid }: { showid: boolean }) {
  return (
    <svg
      viewBox="0 0 650 500"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 !z-0"
    >
      {/* ALU */}
      <rect
        x={72}
        y={26}
        width={308}
        height={212}
        rx={18}
        className="fill-sky-500/[0.07] stroke-sky-500/30"
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      <text x={100} y={39} className="fill-sky-400 text-[9px] font-bold uppercase tracking-wider">
        Unidad aritmético-lógica
      </text>

      {/* Registros de uso general */}
      <rect
        x={436}
        y={24}
        width={68}
        height={showid ? 214 : 190}
        rx={16}
        className="fill-mantis-500/[0.08] stroke-mantis-500/35"
        strokeWidth={1.5}
        strokeDasharray="6 4"
      />
      {!showid && (
        <text
          x={470}
          y={206}
          textAnchor="middle"
          className="fill-mantis-400 text-[9px] font-bold uppercase tracking-wider"
        >
          Registros
        </text>
      )}
    </svg>
  );
}

/** Frase corta con el rol de un registro (ej. "próxima instrucción"). */
export function RegisterRole({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span
      className={clsx(
        "pointer-events-none absolute select-none text-[9px] font-medium italic leading-[1.1] text-stone-400",
        className,
      )}
    >
      {children}
    </span>
  );
}

/**
 * Leyenda de los buses y botón para mostrar u ocultar el rol de los registros.
 * Va en la esquina superior derecha de la CPU, en columna, porque es el único
 * hueco libre: abajo a la derecha tapaba la unidad de control y las líneas
 * rd, wr e io/m.
 */
export function BusLegend() {
  const [settings, setSettings] = useSettings();
  const showRoles = settings.showRegisterRoles;

  return (
    <div className="absolute right-[6px] top-[10px] flex w-[86px] flex-col items-start gap-[5px] rounded-xl border border-stone-700 bg-stone-900/90 p-1.5 text-[10px] leading-none text-stone-300">
      <span className="font-bold uppercase tracking-wider text-stone-400">Buses</span>
      {Object.entries(BUS_COLORS).map(([key, bus]) => (
        <span key={key} className="flex items-center gap-1" title={`Bus de ${bus.label}`}>
          <span className={clsx("block h-[3px] w-4 rounded-full", bus.line)} />
          {bus.label}
        </span>
      ))}
      <button
        type="button"
        aria-pressed={showRoles}
        title={
          showRoles
            ? "Ocultar qué guarda IP, IR, MAR y MBR"
            : "Mostrar qué guarda IP, IR, MAR y MBR"
        }
        onClick={() => setSettings(s => ({ ...s, showRegisterRoles: !s.showRegisterRoles }))}
        className={clsx(
          "mt-0.5 flex items-center gap-1 rounded-lg border px-1.5 py-0.5 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
          showRoles
            ? "border-mantis-500/60 bg-mantis-500/15 text-mantis-300"
            : "border-stone-600 text-stone-400 hover:text-stone-200",
        )}
      >
        <span
          className={clsx("size-3", showRoles ? "icon-[lucide--eye]" : "icon-[lucide--eye-off]")}
        />
        roles
      </button>
    </div>
  );
}
