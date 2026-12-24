import clsx from "clsx";
import { useAtomValue } from "jotai";
import { memo, useMemo } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

import { type CpuStats, cpuStats, formatDecimal, type InstructionCycles } from "./cpu-stats";
import { instructionCompleteAtom, messageHistoryAtom } from "./state";

/** Alto máximo de una columna del gráfico, en píxeles. */
const CHART_HEIGHT = 72;
/** Escala mínima: que una sola instrucción corta no ocupe todo el alto. */
const MIN_SCALE = 8;

type CPUStatsProps = {
  className?: string;
  /** Tamaño para el diagrama, que se ve achicado; sin esto, el del celular. */
  large?: boolean;
};

/**
 * Estadísticas de la CPU: la cuenta del CPI escrita con sus números y un
 * gráfico con los ciclos de cada instrucción, separados en búsqueda y
 * ejecución. Usa los mismos pasos que el panel "Ciclo de instrucción".
 */
export const CPUStats = memo(({ className, large = false }: CPUStatsProps) => {
  const translate = useTranslate();
  const [settings] = useSettings();
  const messages = useAtomValue(messageHistoryAtom);
  const complete = useAtomValue(instructionCompleteAtom) === true;
  const visible = settings.showStatsCPU;
  const stats = useMemo(
    () => cpuStats(visible ? messages : [], complete),
    [visible, messages, complete],
  );

  if (!visible) return null;

  const cycleSeconds = 1 / settings.simulationSpeed;
  const count = stats.instructions.length;

  return (
    <section
      aria-label={translate("computer.cpu.stats")}
      data-testid="cpu-stats"
      className={clsx(
        "border bg-stone-900",
        large
          ? "rounded-2xl border-stone-600 p-3 text-sm"
          : "rounded-xl border-stone-700 p-2.5 text-xs",
        className,
      )}
    >
      <header className="mb-2 flex items-center justify-between gap-2">
        <h3 className={clsx("font-bold text-mantis-400", large ? "text-lg" : "text-sm")}>
          {translate("computer.cpu.stats")}
        </h3>
        <StatsHelp />
      </header>

      <div className="flex items-stretch gap-1.5">
        <Tile value={String(stats.cycles)} label={stats.cycles === 1 ? "ciclo" : "ciclos"} />
        <Sign>÷</Sign>
        <Tile value={String(count)} label={count === 1 ? "instrucción" : "instrucciones"} />
        <Sign>=</Sign>
        <Tile
          value={stats.cpi === null ? "–" : formatDecimal(stats.cpi)}
          label="CPI"
          hint="Ciclos por instrucción, en promedio"
          highlight
        />
        <Tile
          value={`${formatDecimal(stats.cycles * cycleSeconds)} s`}
          label="tiempo"
          hint={`${stats.cycles} ciclos × ${formatDecimal(cycleSeconds)} s cada uno`}
          className="ml-1.5"
        />
      </div>

      <CyclesChart stats={stats} maxColumns={large ? 15 : 8} />
    </section>
  );
});
CPUStats.displayName = "CPUStats";

function Sign({ children }: { children: string }) {
  return (
    <span className="flex shrink-0 items-center text-xl font-bold text-stone-300">{children}</span>
  );
}

function Tile({
  value,
  label,
  hint,
  highlight,
  className,
}: {
  value: string;
  label: string;
  hint?: string;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      title={hint}
      className={clsx(
        "flex flex-auto basis-14 flex-col items-center rounded-xl border px-1 py-1.5",
        highlight ? "border-mantis-500 bg-mantis-900/40" : "border-stone-700 bg-stone-800",
        className,
      )}
    >
      <span
        className={clsx(
          "whitespace-nowrap font-mono text-[1.375rem] font-bold leading-tight",
          highlight ? "text-mantis-300" : "text-white",
        )}
      >
        {value}
      </span>
      <span className="text-stone-300">{label}</span>
    </div>
  );
}

function CyclesChart({ stats, maxColumns }: { stats: CpuStats; maxColumns: number }) {
  const all = stats.current ? [...stats.instructions, stats.current] : stats.instructions;
  const shown = all.slice(-maxColumns);
  const scale = Math.max(MIN_SCALE, ...shown.map(i => i.total));
  const px = (cycles: number) => (cycles / scale) * CHART_HEIGHT;

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-stone-200">
        <b className="mr-auto">
          {all.length > shown.length
            ? `Últimas ${shown.length} instrucciones`
            : "Ciclos de cada instrucción"}
        </b>
        <Legend dot="bg-blue-500" name="búsqueda" cycles={stats.fetch} />
        <Legend dot="bg-green-500" name="ejecución" cycles={stats.execute} />
        {stats.interrupt > 0 && (
          <Legend dot="bg-red-500" name="interrupción" cycles={stats.interrupt} />
        )}
      </div>

      {/* El alto no cambia con los datos, para que el diagrama no se mueva */}
      <div className="relative mt-1.5 h-[108px]">
        {shown.length === 0 ? (
          <p className="flex h-full items-center justify-center rounded-xl border border-dashed border-stone-600 px-4 text-center text-sm text-stone-300">
            Ejecutá el programa y cada instrucción va a sumar una columna.
          </p>
        ) : (
          <>
            <ol className="flex h-full items-end gap-1">
              {shown.map(item => (
                <Column key={item.order} item={item} px={px} inProgress={item === stats.current} />
              ))}
            </ol>
            {stats.cpi !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 flex items-center"
                style={{ bottom: 18 + px(stats.cpi), transform: "translateY(50%)" }}
              >
                <span className="flex-1 border-t-2 border-dashed border-amber-400" />
                <span className="rounded bg-stone-900 px-1 font-bold leading-4 text-amber-300">
                  CPI {formatDecimal(stats.cpi)}
                </span>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Legend({ dot, name, cycles }: { dot: string; name: string; cycles: number }) {
  return (
    <span className="flex items-center gap-1">
      <span aria-hidden="true" className={clsx("size-2.5 rounded-sm", dot)} />
      {name} <b className="font-mono">{cycles}</b>
    </span>
  );
}

function Column({
  item,
  px,
  inProgress,
}: {
  item: InstructionCycles;
  px: (cycles: number) => number;
  inProgress: boolean;
}) {
  const parts = [
    `${item.fetch} de búsqueda`,
    `${item.execute} de ejecución`,
    ...(item.interrupt > 0 ? [`${item.interrupt} de interrupción`] : []),
  ].join(" + ");
  const description = inProgress
    ? `${item.instruction} (en curso): van ${item.total} ciclos`
    : `${item.instruction}: ${item.total} ciclos = ${parts}`;
  return (
    <li
      title={description}
      aria-label={description}
      data-testid="cpu-stats-column"
      className={clsx("flex w-8 shrink-0 flex-col items-center", inProgress && "opacity-50")}
    >
      {/* Con fondo y por encima de la línea del CPI, que si no tacha el número */}
      <span className="relative z-10 rounded bg-stone-900 px-0.5 font-mono font-bold leading-4 text-stone-100">
        {item.total}
      </span>
      <span className="flex w-6 flex-col-reverse overflow-hidden rounded-t-md">
        <span className="bg-blue-500" style={{ height: px(item.fetch) }} />
        <span className="bg-green-500" style={{ height: px(item.execute) }} />
        <span className="bg-red-500" style={{ height: px(item.interrupt) }} />
      </span>
      <span className="h-[18px] font-mono text-xs leading-[18px] text-stone-200">
        {item.instruction.split(" ")[0]}
      </span>
    </li>
  );
}

function StatsHelp() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="rounded-full border border-stone-600 px-2.5 py-0.5 text-stone-200 transition-colors hover:border-mantis-400 hover:text-white"
        >
          ¿Qué es el CPI?
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={8}
        className="space-y-2 !rounded-xl p-3 text-sm leading-snug text-stone-200"
      >
        <p>
          <b className="text-mantis-300">CPI</b> son los ciclos que usa cada instrucción, en
          promedio. Si baja, el mismo reloj ejecuta más instrucciones por segundo.
        </p>
        <p>
          La búsqueda siempre usa los mismos ciclos. La diferencia está en la{" "}
          <b className="text-green-300">ejecución</b>: ir a la memoria suma ciclos.
        </p>
        <p>
          <b className="text-white">Tiempo</b> = ciclos × lo que dura cada uno. Depende de la
          velocidad elegida en Configuración.
        </p>
      </PopoverContent>
    </Popover>
  );
}
