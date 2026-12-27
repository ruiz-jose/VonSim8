import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import { simulationAtom, useSimulation } from "@/computer/simulation";
import { usePhone } from "@/hooks/usePhone";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { TraceButton } from "@/trace/TraceButton";

import { CycleStepList } from "./CycleStepList";
import { PracticeToggle } from "./PracticeToggle";
import { instructionCompleteAtom, liveStepAtom } from "./state";
import { useCycleHistory } from "./useCycleHistory";
import { usePracticeMode } from "./usePracticeMode";

/**
 * Panel "Ciclo de instrucción": muestra, paso a paso, qué hace la CPU en la
 * instrucción actual, con la notación de transferencia de registros y una
 * explicación en lenguaje simple.
 */
export function RegisterTransferMessages() {
  const translate = useTranslate();
  const phone = usePhone() !== null;
  const messageHistory = useCycleHistory();
  const liveStep = useAtomValue(liveStepAtom);
  const instructionComplete = useAtomValue(instructionCompleteAtom);
  // Contar los pasos que se ven, no los del simulador (en PUSH suma uno de más)
  const cycleCount = messageHistory.at(-1)?.cycle ?? 0;
  const simulationStatus = useAtomValue(simulationAtom);
  const { devices } = useSimulation();
  const [settings] = useSettings();
  const containerRef = useRef<HTMLDivElement>(null);

  // Mantener a la vista el paso actual (siempre es el último de la lista)
  useEffect(() => {
    const container = containerRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messageHistory, liveStep, instructionComplete]);

  const {
    enabled: practiceEnabled,
    toggle,
    practice,
    score,
  } = usePracticeMode(
    messageHistory,
    simulationStatus.type === "paused",
    instructionComplete === true,
  );

  // Mantener a la vista la pregunta del modo práctica
  const askIndex = practice?.question?.index ?? null;
  useEffect(() => {
    const container = containerRef.current;
    if (container && askIndex !== null) container.scrollTop = container.scrollHeight;
  }, [askIndex]);

  if (!settings.showCyclePanel) return null;

  const showLive = simulationStatus.type === "running" ? liveStep : null;

  return (
    <section
      // La clave cambia con el PIC para que la vista vuelva a encuadrar todo al moverse el panel
      key={devices.pic ? "con-pic" : "sin-pic"}
      aria-label="Ciclo de instrucción"
      className={clsx(
        "absolute z-10 flex h-[440px] w-[420px] flex-col rounded-xl border-2 border-stone-500/60 bg-stone-900 shadow-2xl",
        // Con el PIC activo, el panel va a la izquierda de la CPU para no taparlo
        devices.pic ? "left-[-460px] top-0" : "left-[20px] top-[520px]",
      )}
    >
      <header className="flex items-center justify-between rounded-t-xl border-b border-stone-600/60 bg-stone-800 px-4 py-2.5">
        <h3 className="text-sm font-bold uppercase tracking-wide text-mantis-400">
          Ciclo de instrucción
        </h3>
        <div className="flex items-center gap-3">
          <PracticeToggle enabled={practiceEnabled} onToggle={toggle} score={score} />
          <span className="text-xs text-stone-400" title="Ciclos de reloj de la instrucción actual">
            Ciclos: {cycleCount}
          </span>
        </div>
      </header>

      <div ref={containerRef} className="scrollbar-thin flex-1 overflow-y-auto p-3">
        {messageHistory.length === 0 && !showLive ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <span className="text-4xl" aria-hidden="true">
              ⏳
            </span>
            <p className="text-sm font-bold text-stone-300">Todavía no hay pasos</p>
            <p className="text-xs text-stone-400">
              {phone ? (
                <>
                  Tocá <b>{translate("control.action.next-step")}</b>
                </>
              ) : (
                <>
                  Presioná <kbd className="rounded bg-stone-700 px-1 font-mono">F7</kbd>
                </>
              )}{" "}
              para avanzar un ciclo y ver qué hace la CPU en cada paso.
            </p>
          </div>
        ) : (
          <CycleStepList
            messages={messageHistory}
            liveStep={showLive}
            lastInstructionComplete={instructionComplete === true}
            practice={practice}
          />
        )}
      </div>

      <TraceButton className="flex items-center justify-center gap-1.5 rounded-b-xl border-t border-stone-600/60 bg-stone-800 px-4 py-2 text-xs font-semibold text-stone-200 transition hover:text-mantis-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-mantis-400">
        <span className="icon-[lucide--table-2] size-4 text-mantis-400" aria-hidden="true" />
        Completar la tabla de seguimiento
      </TraceButton>
    </section>
  );
}
