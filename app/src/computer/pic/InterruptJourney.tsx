import clsx from "clsx";
import { useAtomValue } from "jotai";

import { useSimulation } from "@/computer/simulation";
import { useSettings } from "@/lib/settings";

import { describeStep, JOURNEY_STEPS, lineDevice, picJourneyAtom, STEP_LABELS } from "./journey";

/**
 * Panel «Interrupción paso a paso»: los 9 pasos de una interrupción por
 * hardware a través del PIC, con el paso actual resaltado y explicado con los
 * valores reales (línea, ID, dirección de la rutina).
 */
export function InterruptJourney() {
  const { devices } = useSimulation();
  const [settings, setSettings] = useSettings();
  const journey = useAtomValue(picJourneyAtom);

  if (!devices.pic) return null;

  // A la derecha del panel Pila, debajo del panel del ciclo (que con el PIC
  // va a la izquierda de la CPU).
  const position = "left-[-225px] top-[460px]";

  const setVisible = (visible: boolean) =>
    setSettings(prev => ({ ...prev, showPicJourney: visible }));

  if (!settings.showPicJourney) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        className={clsx(
          "absolute z-10 flex items-center gap-1 rounded-lg border border-fuchsia-500/70 bg-stone-900 px-2 py-1 text-sm font-medium text-fuchsia-300 shadow-lg hover:bg-stone-800",
          position,
        )}
        title="Mostrar el panel Interrupción paso a paso"
        data-testid="pic-journey-show"
      >
        <span aria-hidden="true" className="icon-[lucide--zap] size-4" />
        Mostrar interrupción
      </button>
    );
  }

  const current = journey.step === null ? -1 : JOURNEY_STEPS.indexOf(journey.step);
  const warning =
    (journey.step === "request" && journey.masked) ||
    (journey.step === "intr" && journey.waitingIF) ||
    (journey.step === "iret" && journey.noEOI);

  return (
    <section
      aria-label="Interrupción paso a paso"
      className={clsx(
        "absolute z-10 w-[215px] rounded-lg border border-fuchsia-500/60 bg-stone-900 shadow-2xl [&_*]:z-20",
        position,
      )}
      data-testid="pic-journey"
      data-step={journey.step ?? "idle"}
    >
      <div className="flex items-start justify-between">
        <span className="block whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-fuchsia-600 px-2 py-1 text-sm font-bold text-white shadow">
          Interrupción paso a paso
        </span>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="m-1 flex items-center rounded p-1 text-stone-400 hover:bg-stone-700 hover:text-white"
          title="Ocultar el panel (se vuelve a mostrar desde el botón o la configuración)"
          aria-label="Ocultar el panel Interrupción paso a paso"
        >
          <span aria-hidden="true" className="icon-[lucide--eye-off] size-3.5" />
        </button>
      </div>

      <div className="px-2.5 pb-2.5 pt-1.5 font-sans">
        {journey.line !== null && (
          <p className="mb-1.5 text-xs text-stone-300">
            <span className="font-bold text-fuchsia-300">IRQ{journey.line}</span> ·{" "}
            {lineDevice(journey.line)}
            {journey.id !== null && (
              <>
                {" "}
                · ID <span className="font-mono font-bold text-white">{hex(journey.id)}</span>
              </>
            )}
          </p>
        )}

        <ol className="relative flex flex-col">
          {/* Riel vertical que une los pasos */}
          <span aria-hidden="true" className="absolute inset-y-2 left-[9px] w-0.5 bg-stone-700" />
          {JOURNEY_STEPS.map((step, index) => {
            const isCurrent = index === current;
            const isDone = index < current || (journey.done && isCurrent);
            const label = STEP_LABELS[step];
            return (
              <li
                key={step}
                aria-current={isCurrent ? "step" : undefined}
                className={clsx(
                  "relative flex gap-2 rounded-md py-0.5 pr-1",
                  isCurrent && "bg-fuchsia-950/60",
                )}
              >
                <span
                  className={clsx(
                    "relative mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-bold",
                    isDone
                      ? "border-mantis-500 bg-mantis-600 text-white"
                      : isCurrent
                        ? warning
                          ? "border-amber-300 bg-amber-500 text-stone-900"
                          : "border-fuchsia-300 bg-fuchsia-500 text-white shadow-[0_0_10px_2px_rgba(217,70,239,0.6)]"
                        : "border-stone-600 bg-stone-800 text-stone-400",
                  )}
                >
                  {isDone ? "✓" : index + 1}
                  {isCurrent && !journey.done && !warning && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-ping rounded-full bg-fuchsia-400/50"
                    />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={clsx(
                      "truncate text-xs leading-5",
                      isCurrent
                        ? "font-bold text-white"
                        : isDone
                          ? "text-stone-300"
                          : "text-stone-500",
                    )}
                    title={`${label.title} (${label.who})`}
                  >
                    {label.title}
                  </p>
                  {isCurrent && (
                    <p className="-mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-fuchsia-300">
                      {label.who}
                    </p>
                  )}
                  {isCurrent && (
                    <p
                      className={clsx(
                        "mb-1 text-[11px] leading-snug",
                        warning ? "text-amber-200" : "text-stone-200",
                      )}
                      data-testid="pic-journey-text"
                    >
                      {describeStep(journey)}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        {journey.step === null && (
          <p className="mt-1.5 rounded border border-dashed border-fuchsia-500/50 px-2 py-1.5 text-[11px] leading-snug text-stone-400">
            {describeStep(journey)}
          </p>
        )}

        {journey.queued !== null && !journey.done && (
          <p className="mt-1.5 rounded bg-stone-800 px-2 py-1 text-[11px] leading-snug text-stone-300">
            IRQ{journey.queued} también pidió: queda esperando en IRR hasta que esta termine.
          </p>
        )}
      </div>
    </section>
  );
}

const hex = (n: number) => `${n.toString(16).toUpperCase().padStart(2, "0")}h`;
