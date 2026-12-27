import clsx from "clsx";
import { useAtomValue } from "jotai";

import { AVAILABLE_TUTORIALS } from "@/components/educational/InteractiveTutorial";
import { FirstCycleButton } from "@/first-cycle/FirstCycleButton";

import { completedTutorialsAtom, validTutorialsDone } from "./state";

/** Tutoriales que se ofrecen, en el orden sugerido. */
export const TUTORIAL_IDS = ["cpu-components", "registers", "memory"] as const;

export const tutorials = TUTORIAL_IDS.map(id => AVAILABLE_TUTORIALS.find(t => t.id === id)!);

/** Pestaña "Tutoriales" del Centro de aprendizaje: teoría corta con preguntas. */
export function TutorialsPanel({
  onStart,
  onFirstCycle,
}: {
  onStart: (id: string) => void;
  onFirstCycle: () => void;
}) {
  const done = validTutorialsDone(useAtomValue(completedTutorialsAtom), TUTORIAL_IDS);

  return (
    <div className="p-3">
      <FirstCycleButton onOpen={onFirstCycle} className="mb-3" />
      <div className="flex items-start gap-2 px-1">
        <p className="flex-1 text-xs text-stone-400">
          Repasá la teoría paso a paso y respondé una pregunta al final. Después, practicá con las
          misiones.
        </p>
        <span className="shrink-0 text-xs text-stone-400">
          {done.length}/{tutorials.length} leídos
        </span>
      </div>

      <div className="mt-2">
        {tutorials.map(tutorial => {
          const isDone = done.includes(tutorial.id);
          return (
            <button
              key={tutorial.id}
              type="button"
              data-testid={`tutorial-${tutorial.id}`}
              onClick={() => onStart(tutorial.id)}
              className="flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors hover:bg-stone-800/70"
            >
              <span
                className={clsx(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs",
                  isDone
                    ? "bg-mantis-500/25 text-mantis-300"
                    : "border border-stone-600 text-stone-500",
                )}
                aria-label={isDone ? "Leído" : "Pendiente"}
              >
                {isDone ? "✔" : ""}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-stone-100">{tutorial.title}</span>
                <span className="block text-xs text-stone-400">{tutorial.description}</span>
              </span>
              <span className="shrink-0 text-xs text-stone-500">{tutorial.estimatedTime} min</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
