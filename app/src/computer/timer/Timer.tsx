import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Clock } from "@/computer/clock/Clock";
import { Register } from "@/computer/shared/Register";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

import { TIMER_HEIGHT, TIMER_LEFT, TIMER_TOP, TIMER_WIDTH } from "./layout";
import { timerProgress } from "./progress";
import { COMPAtom, CONTAtom, timerRequestAtom } from "./state";

/** Hasta este valor de COMP, la barra tiene un casillero por tic. */
const MAX_STEPS = 16;

/**
 * Timer en los puertos 10h–11h. Compara CONT, que suma 1 por cada tic del
 * reloj, con COMP: la barra y la línea de abajo muestran cuánto falta para que
 * sean iguales y pida la interrupción.
 */
export function Timer() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const [settings] = useSettings();
  const cont = useAtomValue(CONTAtom).unsigned;
  const comp = useAtomValue(COMPAtom).unsigned;
  const requested = useAtomValue(timerRequestAtom);

  if (!devices.timer) return null;

  const { status, remaining } = timerProgress(cont, comp, requested);
  const reached = status === "request" || status === "equal";

  return (
    <div
      className="absolute z-10 flex flex-col rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left: TIMER_LEFT, top: TIMER_TOP, width: TIMER_WIDTH, height: TIMER_HEIGHT }}
      data-testid="timer"
    >
      <div className="flex items-start">
        <span className="block w-min rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
          {translate("computer.timer")}
        </span>
        <div className="ml-auto flex items-center gap-1.5 pr-2 pt-1">
          <span className="whitespace-nowrap text-xs text-stone-300">
            {translate("computer.timer-tick", settings.clockSpeed)}
          </span>
          <Clock />
        </div>
      </div>

      {/* CONT ¿es igual a COMP? */}
      <div className="flex items-start justify-between px-2.5 pt-4">
        <div className="flex flex-col items-center gap-1.5">
          <Register
            name="CONT"
            title={IOAddress.format(0x10)}
            valueAtom={CONTAtom}
            springs="timer.CONT"
            className="!px-1"
          />
          <Hint>{translate("computer.timer-count", cont)}</Hint>
        </div>
        <span
          aria-hidden="true"
          className={clsx(
            "mt-2.5 font-mono text-lg font-bold leading-none",
            reached ? "text-mantis-300" : "text-stone-500",
          )}
        >
          {cont === comp ? "=" : "≠"}
        </span>
        <div className="flex flex-col items-center gap-1.5">
          <Register
            name="COMP"
            title={IOAddress.format(0x11)}
            valueAtom={COMPAtom}
            springs="timer.COMP"
            className="!px-1"
          />
          <Hint>{comp === 0 ? "—" : translate("computer.timer-goal", comp)}</Hint>
        </div>
      </div>

      <div className="mt-auto space-y-1.5 px-2.5 pb-2">
        <ProgressBar cont={cont} comp={comp} status={status} />
        <div
          className={clsx(
            "flex items-center gap-1.5 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-xs font-medium",
            status === "idle" && "border-stone-700 text-stone-400",
            (status === "counting" || status === "equal") &&
              "border-mantis-600/60 bg-mantis-950/50 text-mantis-300",
            status === "passed" && "border-amber-500/70 bg-amber-950/60 text-amber-200",
            status === "request" && "border-fuchsia-500/70 bg-fuchsia-950/60 text-fuchsia-200",
          )}
          data-testid="timer-status"
        >
          <span
            aria-hidden="true"
            className={clsx(
              "size-3.5 shrink-0",
              status === "request" ? "icon-[lucide--bell-ring]" : "icon-[lucide--hourglass]",
            )}
          />
          {status === "counting"
            ? translate("computer.timer-status.counting", remaining)
            : translate(`computer.timer-status.${status}`)}
        </div>
      </div>
    </div>
  );
}

/** Valor del registro en decimal: en el recuadro está en hexadecimal. */
function Hint({ children }: { children: React.ReactNode }) {
  return <span className="text-[11px] leading-tight text-stone-400">{children}</span>;
}

/** Cuánto lleva CONT del camino a COMP. */
function ProgressBar({
  cont,
  comp,
  status,
}: {
  cont: number;
  comp: number;
  status: ReturnType<typeof timerProgress>["status"];
}) {
  const color =
    status === "request"
      ? "bg-fuchsia-400"
      : status === "passed"
        ? "bg-amber-400"
        : "bg-mantis-400";

  if (comp > 0 && comp <= MAX_STEPS) {
    return (
      <div aria-hidden="true" className="flex h-2 gap-0.5">
        {Array.from({ length: comp }, (_, i) => (
          <span
            key={i}
            className={clsx(
              "flex-1 rounded-sm transition-colors duration-300",
              i < cont ? color : "bg-stone-700",
            )}
          />
        ))}
      </div>
    );
  }

  const percent = comp === 0 ? 0 : Math.min(cont / comp, 1) * 100;
  return (
    <div aria-hidden="true" className="h-2 overflow-hidden rounded-sm bg-stone-700">
      <div
        className={clsx("h-full transition-[width] duration-300", color)}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
