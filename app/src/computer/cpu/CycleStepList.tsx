import clsx from "clsx";
import { useAtomValue } from "jotai";
import { Fragment, useState } from "react";

import { PHASE_DESCRIPTIONS } from "./cycle-explanations";
import { phaseOfStage } from "./cycle-phase";
import { groupByInstruction, summarizeInstruction } from "./instruction-summary";
import { InstructionSummaryCard } from "./InstructionSummaryCard";
import {
  describeInterruptCheck,
  type InterruptCheck,
  interruptTaken,
  showInterruptCheckAtom,
} from "./interrupt-check";
import { PracticeBadge, PracticeQuestion } from "./PracticeQuestion";
import { StackQuestion } from "./StackQuestion";
import type { CycleMessage } from "./state";
import type { PracticeResult, PracticeState } from "./usePracticeMode";

type StageStyle = { icon: string; title: string; card: string; badge: string; text: string };

const PHASE_STYLES: Record<string, StageStyle> = {
  Búsqueda: {
    icon: "📥",
    title: "text-blue-300",
    card: "border-blue-400/40 bg-blue-900/20",
    badge: "bg-blue-600",
    text: "text-blue-100",
  },
  Ejecución: {
    icon: "⚡",
    title: "text-green-300",
    card: "border-green-400/40 bg-green-900/20",
    badge: "bg-green-600",
    text: "text-green-100",
  },
  Interrupción: {
    icon: "🚨",
    title: "text-red-300",
    card: "border-red-400/40 bg-red-900/20",
    badge: "bg-red-600",
    text: "text-red-100",
  },
};

const DEFAULT_STYLE: StageStyle = {
  icon: "⚙️",
  title: "text-stone-300",
  card: "border-stone-500/40 bg-stone-800/40",
  badge: "bg-stone-600",
  text: "text-stone-100",
};

const styleFor = (stage: string) => PHASE_STYLES[phaseOfStage(stage).phase] ?? DEFAULT_STYLE;

function PhaseHeader({ stage, showDescription }: { stage: string; showDescription: boolean }) {
  const { phase } = phaseOfStage(stage);
  const style = styleFor(stage);
  return (
    <li className="mb-1.5 mt-3 flex list-none items-center gap-2 first:mt-0">
      <span className="text-base" aria-hidden="true">
        {style.icon}
      </span>
      <div className="min-w-0">
        <h4 className={clsx("text-sm font-bold", style.title)} title={PHASE_DESCRIPTIONS[phase]}>
          {phase}
        </h4>
        {showDescription && PHASE_DESCRIPTIONS[phase] && (
          <p className="text-xs leading-tight text-stone-400">{PHASE_DESCRIPTIONS[phase]}</p>
        )}
      </div>
    </li>
  );
}

type StepCardProps = {
  msg: CycleMessage;
  isCurrent: boolean;
  /** Modo práctica: resultado de la predicción de este paso, si la hubo. */
  result?: PracticeResult;
};

function StepCard({ msg, isCurrent, result }: StepCardProps) {
  const style = styleFor(msg.stage);
  const { detail } = phaseOfStage(msg.stage);
  // Solo el paso actual muestra su explicación; los anteriores la muestran al tocarlos
  const [open, setOpen] = useState(false);
  const showExplanation = isCurrent || open;
  const canToggle = !isCurrent && Boolean(msg.explanation);
  return (
    <li
      aria-current={isCurrent ? "step" : undefined}
      className={clsx(
        "ml-6 flex gap-2.5 rounded-xl border-l-2 py-1.5 pl-3 pr-2 transition-colors",
        style.card,
        isCurrent ? "ring-2 ring-white/40" : "opacity-75",
        canToggle && "cursor-pointer hover:opacity-100",
      )}
      onClick={canToggle ? () => setOpen(o => !o) : undefined}
      title={canToggle ? (open ? "Ocultar explicación" : "Ver explicación") : undefined}
    >
      <span
        className={clsx(
          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white",
          style.badge,
        )}
        title={`Ciclo ${msg.cycle} de esta instrucción`}
      >
        {msg.cycle}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <code className={clsx("font-mono text-xs font-semibold", style.text)}>{msg.action}</code>
          {detail && <span className="text-[10px] italic text-stone-400">{detail}</span>}
        </div>
        {showExplanation && msg.explanation && (
          <p
            className={clsx(
              "mt-0.5 text-xs leading-snug",
              isCurrent ? "text-stone-200" : "text-stone-400",
            )}
          >
            {msg.explanation}
          </p>
        )}
        {result && result.status !== "ok" && (
          <p className="mt-0.5 text-[11px] text-red-300">
            Elegiste: <code className="font-mono">{result.chosen}</code>
          </p>
        )}
      </div>
      {result && <PracticeBadge status={result.status} />}
    </li>
  );
}

/**
 * Chequeo de interrupción al final de la ejecución. No es una fase ni un
 * ciclo más: es la pregunta que decide qué se busca a continuación.
 */
function InterruptCheckRow({ check }: { check: InterruptCheck }) {
  const taken = interruptTaken(check);
  const { answer, reason, next } = describeInterruptCheck(check);
  return (
    <li
      className={clsx(
        "ml-6 flex list-none gap-2.5 rounded-lg border border-dashed py-1.5 pl-3 pr-2 text-xs",
        taken ? "border-red-400/60 bg-red-950/30" : "border-stone-500/60 bg-stone-800/40",
      )}
      aria-label={`Chequeo de interrupción: ${answer}, ${next}`}
    >
      <span className="mt-0.5 text-sm" aria-hidden="true">
        🔔
      </span>
      <div className="min-w-0 flex-1 leading-snug">
        <p className="font-semibold text-stone-200">
          ¿Hay una interrupción pendiente?{" "}
          <span
            className={clsx(
              "rounded px-1.5 py-px font-bold text-white",
              taken ? "bg-red-600" : "bg-stone-600",
            )}
          >
            {answer}
          </span>{" "}
          <span aria-hidden="true">→</span>{" "}
          <span className={taken ? "text-red-200" : "text-blue-200"}>{next}</span>
        </p>
        <p className="mt-0.5 text-stone-400">Chequeo al final de la ejecución: {reason}.</p>
      </div>
    </li>
  );
}

/**
 * Lista de pasos del ciclo de instrucción, agrupados por instrucción y por
 * fase. El último paso registrado se destaca; si hay una animación en curso,
 * se muestra al final qué se está haciendo en ese momento. Cada instrucción
 * terminada cierra con un resumen.
 */
export function CycleStepList({
  messages,
  liveStep,
  lastInstructionComplete = false,
  practice,
}: {
  messages: CycleMessage[];
  liveStep: string | null;
  /** La última instrucción de la lista ya terminó (muestra su resumen). */
  lastInstructionComplete?: boolean;
  practice?: PracticeState;
}) {
  const showInterruptCheck = useAtomValue(showInterruptCheckAtom) === true;
  const groups = groupByInstruction(messages);
  let index = -1;
  return (
    <ol className="space-y-1.5">
      {groups.map((steps, groupIndex) => {
        const isLastGroup = groupIndex === groups.length - 1;
        const showSummary = !isLastGroup || lastInstructionComplete;
        if (!isLastGroup) {
          // Instrucciones anteriores: una sola línea; los pasos se ven al abrirla
          const firstIndex = index + 1;
          index += steps.length;
          return (
            <li key={groupIndex} className="list-none">
              <details className="group rounded-xl border border-stone-700 bg-stone-800/40">
                <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-1.5 text-xs text-stone-300 hover:text-white [&::-webkit-details-marker]:hidden">
                  <span
                    aria-hidden="true"
                    className="icon-[lucide--chevron-right] size-3.5 shrink-0 transition-transform group-open:rotate-90"
                  />
                  <span className="font-mono font-bold text-mantis-300">
                    {steps[0].instruction ?? "Instrucción"}
                  </span>
                  <span className="ml-auto text-stone-400">
                    {steps.length} {steps.length === 1 ? "ciclo" : "ciclos"}
                  </span>
                </summary>
                <ol className="space-y-1.5 px-1 pb-2 pt-1">
                  {steps.map((msg, i) => (
                    <Fragment key={i}>
                      <StepCard
                        msg={msg}
                        isCurrent={false}
                        result={practice?.results[firstIndex + i]}
                      />
                      {showInterruptCheck && msg.intCheck && (
                        <InterruptCheckRow check={msg.intCheck} />
                      )}
                    </Fragment>
                  ))}
                  {showSummary && <InstructionSummaryCard summary={summarizeInstruction(steps)} />}
                </ol>
              </details>
            </li>
          );
        }
        return (
          <Fragment key={groupIndex}>
            {steps[0].instruction && (
              <li className="mt-4 flex list-none items-center gap-2 first:mt-0">
                <span className="h-px flex-1 bg-stone-600" aria-hidden="true" />
                <span className="font-mono text-xs font-bold text-mantis-300">
                  {steps[0].instruction}
                </span>
                <span className="h-px flex-1 bg-stone-600" aria-hidden="true" />
              </li>
            )}
            {steps.map((msg, i) => {
              index++;
              const isNewPhase =
                i === 0 || phaseOfStage(steps[i - 1].stage).phase !== phaseOfStage(msg.stage).phase;
              const isCurrent = !liveStep && index === messages.length - 1;
              return (
                <Fragment key={i}>
                  {isNewPhase && (
                    <PhaseHeader
                      stage={msg.stage}
                      // La descripción de la fase solo en la fase que se está viendo
                      showDescription={
                        phaseOfStage(msg.stage).phase ===
                        phaseOfStage(steps[steps.length - 1].stage).phase
                      }
                    />
                  )}
                  <StepCard msg={msg} isCurrent={isCurrent} result={practice?.results[index]} />
                  {showInterruptCheck && msg.intCheck && <InterruptCheckRow check={msg.intCheck} />}
                </Fragment>
              );
            })}
            {showSummary && <InstructionSummaryCard summary={summarizeInstruction(steps)} />}
          </Fragment>
        );
      })}
      {/* Antes de una instrucción de pila o de INT, una pregunta sobre la pila */}
      {practice && lastInstructionComplete && !liveStep && <StackQuestion />}
      {practice?.question && !liveStep && (
        <PracticeQuestion question={practice.question} onChoose={practice.onChoose} />
      )}
      {liveStep && (
        <li
          className="ml-6 flex items-center gap-2.5 rounded-lg border border-dashed border-mantis-400/60 bg-mantis-900/20 py-1.5 pl-3 pr-2 text-xs font-medium text-mantis-200"
          aria-live="polite"
        >
          <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mantis-400 opacity-75" />
            <span className="relative inline-flex size-2.5 rounded-full bg-mantis-400" />
          </span>
          <span>
            <span className="text-stone-400">Ahora: </span>
            {liveStep}…
          </span>
        </li>
      )}
    </ol>
  );
}
