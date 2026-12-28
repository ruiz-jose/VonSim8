import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import { InteractiveTutorial } from "@/components/educational/InteractiveTutorial";

import { HelpPanel } from "./HelpPanel";
import { LookPanel } from "./path/LookPanel";
import { PathPanel } from "./path/PathPanel";
import { SearchPanel } from "./path/SearchPanel";
import { finishStep, openTopic, pathProgressAtom } from "./path/state";
import { TopicPanel } from "./path/TopicPanel";
import { findTopic, stepTitle, tutorialById } from "./path/topics";
import {
  completedTutorialsAtom,
  learningOpenAtom,
  type LearningView,
  learningViewAtom,
} from "./state";
import { MainButton } from "./ui";

/**
 * «Aprender»: un solo camino por temas. Cada tema tiene los mismos cinco pasos
 * (Mirá, Probá y tres de Resolvé). Se abre desde el birrete del encabezado,
 * desde «Mi camino» en el editor o desde la franja del paso en curso.
 */
export function LearningCenter({
  onShowFirstSteps,
  onShowTour,
}: {
  onShowFirstSteps: () => void;
  onShowTour: () => void;
}) {
  const [open, setOpen] = useAtom(learningOpenAtom);
  const [view, setView] = useAtom(learningViewAtom);
  const setTutorialsDone = useSetAtom(completedTutorialsAtom);
  const progress = useAtomValue(pathProgressAtom);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), [setOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Cada pantalla empieza desde arriba y con el foco adentro
  useEffect(() => {
    if (!open) return;
    if (!panelRef.current?.contains(document.activeElement) || view.screen !== "search") {
      panelRef.current?.focus({ preventScroll: true });
    }
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, [open, view]);

  if (!open) return null;

  const topic = "topic" in view ? findTopic(view.topic) : null;

  if (view.screen === "tutorial" && topic) {
    return createPortal(
      <InteractiveTutorial
        key={view.tutorial}
        tutorial={tutorialById(view.tutorial)}
        onComplete={id => {
          setTutorialsDone(prev => {
            const list = Array.isArray(prev) ? prev : [];
            return list.includes(id) ? list : [...list, id];
          });
          if (view.step) finishStep(topic, 0);
          else openTopic(topic.id);
        }}
        onClose={() => openTopic(topic.id)}
      />,
      document.body,
    );
  }

  const go = (next: LearningView) => () => setView(next);
  let title: ReactNode = "Aprender";
  let back: { label: string; onClick: () => void } | null = {
    label: "Volver a los temas",
    onClick: go({ screen: "path" }),
  };
  let body: ReactNode;
  let footer: ReactNode = null;

  if (view.screen === "topic" && topic) {
    title = topic.title;
    body = <TopicPanel key={topic.id} topic={topic} />;
  } else if (view.screen === "look" && topic?.look.type === "look") {
    title = topic.title;
    back = { label: `Volver a ${topic.title}`, onClick: go({ screen: "topic", topic: topic.id }) };
    body = <LookPanel key={topic.id} topic={topic} look={topic.look.look} />;
    const { done } = progress.find(p => p.topic.id === topic.id)!;
    const following = done.findIndex((isDone, i) => !isDone && i !== 0);
    footer = (
      <MainButton onClick={() => finishStep(topic, 0)} testId="look-continue">
        {following < 0 ? "Listo" : `Seguir: ${stepTitle(topic, following)}`}
      </MainButton>
    );
  } else if (view.screen === "search") {
    title = "Buscar";
    body = <SearchPanel />;
  } else if (view.screen === "help") {
    title = "Ayuda";
    const leaveTo = (action: () => void) => () => {
      close();
      action();
    };
    body = (
      <HelpPanel onShowFirstSteps={leaveTo(onShowFirstSteps)} onShowTour={leaveTo(onShowTour)} />
    );
  } else {
    back = null;
    body = <PathPanel />;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 sm:p-4"
      onMouseDown={e => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="learning-center-title"
        tabIndex={-1}
        data-testid="learning-center"
        // En el celular ocupa toda la pantalla: lo de atrás no distrae
        className="flex h-dvh w-full max-w-md flex-col overflow-hidden bg-stone-900 text-white outline-none max-sm:max-w-none sm:h-auto sm:max-h-[90vh] sm:rounded-2xl sm:border sm:border-stone-600/60 sm:shadow-2xl"
      >
        <div className="flex min-h-14 shrink-0 items-center gap-1 border-b border-stone-700 px-2">
          {back ? (
            <HeaderButton label={back.label} icon="icon-[lucide--chevron-left]" {...back} />
          ) : (
            <span
              className="icon-[lucide--graduation-cap] ml-2 mr-1 size-6 shrink-0 text-mantis-400"
              aria-hidden
            />
          )}
          <h2 id="learning-center-title" className="min-w-0 flex-1 truncate text-lg font-bold">
            {title}
          </h2>
          {!back && (
            <>
              <HeaderButton
                label="Buscar un programa o una misión"
                icon="icon-[lucide--search]"
                onClick={go({ screen: "search" })}
                testId="learning-search"
              />
              <HeaderButton
                label="Ayuda"
                icon="icon-[lucide--circle-help]"
                onClick={go({ screen: "help" })}
                testId="learning-help"
              />
            </>
          )}
          <HeaderButton
            label="Cerrar"
            icon="icon-[lucide--x]"
            onClick={close}
            testId="learning-close"
          />
        </div>
        <div ref={scrollRef} className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
          {body}
        </div>
        {footer && <div className="shrink-0 border-t border-stone-700 p-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

function HeaderButton({
  label,
  icon,
  onClick,
  testId,
}: {
  label: string;
  icon: string;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      data-testid={testId}
      className="flex size-11 shrink-0 items-center justify-center rounded-lg text-stone-300 hover:bg-stone-800 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
    >
      <span className={`${icon} size-5`} aria-hidden />
    </button>
  );
}
