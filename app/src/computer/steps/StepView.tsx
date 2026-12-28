import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import { CPUStats } from "@/computer/cpu/CPUStats";
import { phaseOfStage, phaseText } from "@/computer/cpu/cycle-phase";
import { CycleStepList } from "@/computer/cpu/CycleStepList";
import { groupByInstruction } from "@/computer/cpu/instruction-summary";
import { PracticeBadge, PracticeQuestion } from "@/computer/cpu/PracticeQuestion";
import { PracticeToggle } from "@/computer/cpu/PracticeToggle";
import { StackQuestion } from "@/computer/cpu/StackQuestion";
import { instructionCompleteAtom, liveStepAtom } from "@/computer/cpu/state";
import { useCycleHistory } from "@/computer/cpu/useCycleHistory";
import { usePracticeMode } from "@/computer/cpu/usePracticeMode";
import { COMPUTER_FOCUS_EVENT } from "@/computer/focus";
import { programAddressesAtom } from "@/computer/memory/state";
import { useSimulation } from "@/computer/simulation";
import { TryFinished } from "@/learning/path/TryCard";
import { useTranslate } from "@/lib/i18n";
import { TraceButton } from "@/trace/TraceButton";

import { memoryFocus } from "./memory-window";
import { ProgramResult } from "./ProgramResult";
import {
  changedDevice,
  deviceOutputAtom,
  StepDevices,
  StepModules,
  useHasDevices,
} from "./StepDevices";
import { StepMemory } from "./StepMemory";
import { StepRegisters } from "./StepRegisters";

const PHASE_TEXT = {
  Búsqueda: "text-blue-300",
  Ejecución: "text-green-300",
  Interrupción: "text-red-300",
} as const;

const PHASE_BORDER = {
  Búsqueda: "border-blue-500",
  Ejecución: "border-green-500",
  Interrupción: "border-red-500",
} as const;

/**
 * Vista paso a paso para el celular: el paso actual con su explicación y,
 * en grande, los registros y la memoria que participan. Muestra el mismo
 * estado que el diagrama, sin tener que achicarlo.
 */
export function StepView({ onShowDiagram }: { onShowDiagram: () => void }) {
  const translate = useTranslate();
  const messages = useCycleHistory();
  const liveStep = useAtomValue(liveStepAtom);
  const instructionComplete = useAtomValue(instructionCompleteAtom) === true;
  const programAddresses = useAtomValue(programAddressesAtom);
  const { status } = useSimulation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const cpuRef = useRef<HTMLDivElement>(null);
  const hasDevices = useHasDevices();
  const runningDevices = hasDevices && status.type === "running" && status.until === "infinity";
  const { enabled, toggle, practice, score } = usePracticeMode(
    messages,
    status.type === "paused",
    instructionComplete,
  );

  const live = status.type === "running" ? liveStep : null;
  const last = messages.at(-1);
  const phase = last ? phaseOfStage(last.stage) : null;
  const result = practice?.results[messages.length - 1];

  // La instrucción como la escribió el alumno ("mov al, x"): está en la celda
  // de donde se buscó, que es la dirección del primer paso
  const steps = groupByInstruction(messages).at(-1);
  const source =
    steps?.[0].cycle === 1
      ? programAddresses.find(e => e.address === steps[0].marAddress && e.mnemonic)?.name
      : undefined;
  const instruction = source ?? last?.instruction;

  // Al aparecer una pregunta de práctica, mostrarla
  const question = !live ? practice?.question : null;
  const questionIndex = question?.index ?? null;
  useEffect(() => {
    if (questionIndex !== null) {
      scrollRef.current?.scrollTo?.({ top: cpuRef.current?.offsetTop ?? 0 });
    }
  }, [questionIndex]);

  // En pantallas chicas no entra todo: acompañar al paso. Si el programa cambió
  // una salida (pantalla, luces), mostrarla; si leyó o escribió la memoria, bajar
  // hasta la celda; en los demás pasos, volver a los registros. Al ejecutar todo
  // de corrido, lo que importa son los dispositivos: quedan a la vista.
  const output = useAtomValue(deviceOutputAtom);
  const previousOutput = useRef(output);
  const showingOutput = useRef(false);
  const watchingDevices = useRef(false);
  const stepKey = `${messages.length}-${last?.action ?? ""}`;
  const usesMemory = last?.action.includes("Memoria[MAR]") === true;

  useEffect(() => {
    if (status.type !== "running") return;
    watchingDevices.current = runningDevices;
    if (runningDevices) scrollRef.current?.scrollTo?.({ top: 0, behavior: "smooth" });
  }, [status.type, runningDevices]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    if (previousOutput.current !== output) {
      const device = changedDevice(previousOutput.current, output);
      previousOutput.current = output;
      if (status.type === "stopped") return; // Se reinició: no hay nada nuevo para ver
      showingOutput.current = true;
      container
        .querySelector(`[data-testid=${device}]`)
        ?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
      return;
    }
    if (status.type === "running") return;
    if (stepKey === "0-") {
      // Todavía no empezó (o se reinició): los dispositivos están arriba
      container.scrollTo?.({ top: 0 });
      return;
    }
    if (watchingDevices.current) return;
    if (showingOutput.current) {
      showingOutput.current = false;
      return;
    }
    if (!usesMemory) {
      container.scrollTo?.({ top: cpuRef.current?.offsetTop ?? 0, behavior: "smooth" });
      return;
    }
    const cell = container.querySelector("[data-focus]")?.getBoundingClientRect();
    if (!cell) return;
    const hidden = cell.bottom + 16 - container.getBoundingClientRect().bottom;
    if (hidden > 0) container.scrollBy?.({ top: hidden, behavior: "smooth" });
  }, [stepKey, usesMemory, output, status.type]);

  // La guía de primeros pasos pide centrar un componente (ver ../focus.ts)
  useEffect(() => {
    const onFocus = (event: Event) => {
      const selector = (event as CustomEvent<{ selector?: string }>).detail?.selector;
      if (selector) scrollRef.current?.querySelector(selector)?.scrollIntoView({ block: "start" });
    };
    window.addEventListener(COMPUTER_FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(COMPUTER_FOCUS_EVENT, onFocus);
  }, []);

  return (
    <div className="flex size-full flex-col" data-testid="step-view">
      <div
        aria-live="polite"
        data-testid="current-step"
        className={clsx(
          "mx-2 mb-2 shrink-0 rounded-xl border-l-4 bg-stone-900 px-3 py-2",
          // De corrido los pasos pasan muy rápido para leerlos: el lugar es para los dispositivos
          !runningDevices && "min-h-[112px]",
          phase ? PHASE_BORDER[phase.phase] : "border-stone-600",
        )}
      >
        {last || live ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <b className="truncate font-mono text-lg text-white">{instruction ?? "…"}</b>
              {last && phase && (
                <span className={clsx("shrink-0 text-xs font-semibold", PHASE_TEXT[phase.phase])}>
                  {phaseText(phase)} · {last.cycle}
                </span>
              )}
            </div>
            {runningDevices ? null : live ? (
              <p className="mt-1 text-base text-mantis-200">{live}…</p>
            ) : (
              last && (
                <>
                  <p className="mt-0.5 flex items-center gap-2">
                    <code className="font-mono text-[15px] font-bold text-stone-100">
                      {last.action}
                    </code>
                    {result && <PracticeBadge status={result.status} />}
                  </p>
                  {last.explanation && (
                    <p className="mt-0.5 text-[15px] leading-snug text-stone-200">
                      {last.explanation}
                    </p>
                  )}
                  {status.type === "stopped" && (
                    <>
                      <ProgramResult />
                      <TryFinished />
                    </>
                  )}
                </>
              )
            )}
          </>
        ) : (
          <>
            <b className="text-lg text-white">Listo para empezar</b>
            <p className="mt-1 text-[15px] leading-snug text-stone-200">
              Tocá <b>{translate("control.action.next-step")}</b> para que la CPU busque la primera
              instrucción de tu programa.
            </p>
          </>
        )}
      </div>

      <div
        ref={scrollRef}
        className="scrollbar-thin relative min-h-0 flex-1 space-y-2.5 overflow-y-auto px-2 pb-3"
      >
        <StepDevices />
        <div ref={cpuRef} className="space-y-2.5">
          {enabled && !live && (question || instructionComplete) && (
            // Las mismas preguntas que en el diagrama, con opciones del tamaño del dedo
            <ul className="space-y-2 empty:hidden [&>li]:ml-0 [&_button]:min-h-11 [&_button]:text-sm [&_p]:text-sm">
              {instructionComplete && <StackQuestion />}
              {practice && question && (
                <PracticeQuestion question={question} onChoose={practice.onChoose} />
              )}
            </ul>
          )}

          <StepRegisters />
        </div>
        <StepMemory focus={memoryFocus(messages)} />
        <StepModules onShowDiagram={onShowDiagram} />
        <CPUStats />

        <div className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-stone-700 bg-stone-900 px-3">
          <span className="text-sm text-stone-200">Adiviná el próximo paso</span>
          <span className="[&_button]:min-h-9 [&_button]:px-3 [&_button]:text-sm">
            <PracticeToggle enabled={enabled} onToggle={toggle} score={score} />
          </span>
        </div>
        <TraceButton className="flex min-h-11 w-full items-center justify-between gap-2 rounded-xl border border-stone-700 bg-stone-900 px-3 text-left text-sm text-stone-200 active:bg-stone-700">
          Completar la tabla de seguimiento
          <span className="icon-[lucide--table-2] size-5 shrink-0 text-mantis-400" />
        </TraceButton>

        {messages.length > 0 && (
          <details className="rounded-xl border border-stone-700 bg-stone-900 px-2.5 pb-1">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-stone-200">
              Ver los pasos anteriores
            </summary>
            <div className="pb-2 [&_li]:ml-0">
              <CycleStepList
                messages={messages}
                liveStep={null}
                lastInstructionComplete={instructionComplete}
              />
            </div>
          </details>
        )}
      </div>
    </div>
  );
}
