import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";
import { useState } from "react";

import { openedExamplesAtom, validOpened } from "@/editor/examples/state";
import { completedMissionsAtom, validDone } from "@/missions/state";

import { completedTutorialsAtom, learningViewAtom } from "../state";
import { MainButton, StepBar } from "../ui";
import { nextStep } from "./progress";
import { openExample, openMission, openStep, pathProgressAtom } from "./state";
import { exampleByFile, missionById, STEPS, stepTitle, type Topic, tutorialById } from "./topics";

const SECTIONS = [
  { title: "Mirá", hint: "la idea, en corto", icon: "icon-[lucide--eye]", steps: [0] },
  { title: "Probá", hint: "un programa ya hecho", icon: "icon-[lucide--play]", steps: [1] },
  { title: "Resolvé", hint: "se corrige solo", icon: "icon-[lucide--target]", steps: [2, 3, 4] },
];

/** Un tema por dentro: siempre la misma estructura, en cinco pasos. */
export function TopicPanel({ topic }: { topic: Topic }) {
  const progress = useAtomValue(pathProgressAtom);
  const { done, count, complete } = progress.find(p => p.topic.id === topic.id)!;
  const current = complete ? null : done.indexOf(false);
  const next = nextStep(progress, topic.id);

  return (
    <div className="p-4">
      <p className="mb-2 text-sm text-stone-300">
        {complete ? "Completo" : count === 0 ? topic.summary : `${count} de ${STEPS} pasos hechos`}
      </p>
      <StepBar done={done} current={current} />

      {complete && (
        <section
          data-testid="topic-badge"
          className="mt-4 rounded-2xl border border-amber-500/50 bg-amber-500/10 p-4"
        >
          <p className="flex items-center gap-2 font-bold text-stone-50">
            <span className="icon-[lucide--award] size-6 shrink-0 text-amber-300" aria-hidden />
            Insignia ganada: {topic.badge}
          </p>
          {next && (
            <div className="mt-3">
              <MainButton onClick={() => openStep(next.topic, next.step)} testId="topic-next">
                Seguir con {next.topic.title}
              </MainButton>
            </div>
          )}
        </section>
      )}

      {SECTIONS.map(section => (
        <section key={section.title} className="mt-4">
          <div className="mb-1.5 flex items-center gap-2">
            <span className={clsx(section.icon, "size-4 shrink-0 text-mantis-400")} aria-hidden />
            <h3 className="font-bold text-stone-50">{section.title}</h3>
            <span className="text-sm text-stone-300">{section.hint}</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {section.steps.map(step => (
              <button
                key={step}
                type="button"
                data-testid={`step-${step + 1}`}
                onClick={() => openStep(topic, step)}
                className={clsx(
                  "flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
                  step === current
                    ? "border-mantis-500 bg-mantis-500/15 font-bold"
                    : "border-stone-600 hover:bg-stone-800/70",
                )}
              >
                <DoneMark done={done[step]} current={step === current} />
                <span className="min-w-0 flex-1 text-stone-50">{stepTitle(topic, step)}</span>
                {step === current && (
                  <span className="shrink-0 text-sm text-mantis-300">
                    {count === 0 ? "Empezá acá" : "Seguí acá"}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      ))}

      <More topic={topic} />
    </div>
  );
}

function DoneMark({ done, current = false }: { done: boolean; current?: boolean }) {
  return (
    <span
      role="img"
      aria-label={done ? "Hecho" : "Pendiente"}
      className={clsx(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2",
        done
          ? "border-[#3b7a2a] bg-[#3b7a2a] text-[#ffffff]"
          : current
            ? "border-mantis-500"
            : "border-stone-500",
      )}
    >
      {done && <span className="icon-[lucide--check] size-4" />}
    </span>
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Lo que no hace falta para avanzar: plegado, para no competir con los pasos. */
function More({ topic }: { topic: Topic }) {
  const [open, setOpen] = useState(false);
  const setView = useSetAtom(learningViewAtom);
  const missionsDone = validDone(useAtomValue(completedMissionsAtom));
  const opened = validOpened(useAtomValue(openedExamplesAtom));
  const savedTutorials: unknown = useAtomValue(completedTutorialsAtom);
  const { tutorials = [], examples, missions } = topic.more;
  if (tutorials.length + examples.length + missions.length === 0) return null;

  const items = [
    ...tutorials.map(id => ({
      key: id,
      title: tutorialById(id).title,
      kind: "Lectura",
      done: Array.isArray(savedTutorials) && savedTutorials.includes(id),
      open: () => setView({ screen: "tutorial", tutorial: id, topic: topic.id, step: false }),
    })),
    ...examples.map(file => ({
      key: file,
      title: exampleByFile(file).nombre,
      kind: "Programa",
      done: opened.includes(file),
      open: () => openExample(file),
    })),
    ...missions.map(id => ({
      key: id,
      title: missionById(id).title,
      kind: "Misión",
      done: missionsDone.includes(id),
      open: () => openMission(id),
    })),
  ];
  const summary = [
    tutorials.length > 0 && plural(tutorials.length, "lectura", "lecturas"),
    examples.length > 0 && plural(examples.length, "programa", "programas"),
    missions.length > 0 && plural(missions.length, "misión", "misiones"),
  ].filter(Boolean);

  return (
    <section className="mt-5 border-t border-stone-700 pt-2">
      <button
        type="button"
        data-testid="topic-more"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-12 w-full items-center gap-2 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-bold text-stone-50">Para practicar más</span>
          <span className="block text-sm text-stone-300">
            {new Intl.ListFormat("es").format(summary as string[])}. No hacen falta para avanzar.
          </span>
        </span>
        <span
          aria-hidden
          className={clsx(
            "icon-[lucide--chevron-down] size-5 shrink-0 text-stone-300",
            open && "rotate-180",
          )}
        />
      </button>
      {open && (
        <ul className="mt-1">
          {items.map(item => (
            <li key={item.key}>
              <button
                type="button"
                onClick={item.open}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-1 py-1.5 text-left hover:bg-stone-800/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
              >
                <DoneMark done={item.done} />
                <span className="min-w-0 flex-1 text-sm text-stone-50">{item.title}</span>
                <span className="shrink-0 text-xs text-stone-300">{item.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
