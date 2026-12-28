import { useAtomValue } from "jotai";

import { StepBar } from "../ui";
import { openTopic, pathProgressAtom } from "./state";
import { STEPS, type Topic } from "./topics";

/** Arriba del editor: en qué tema y en qué paso está. Al tocarlo se abre el tema. */
export function PathStrip({ topic, step }: { topic: Topic; step: number | null }) {
  const { done } = useAtomValue(pathProgressAtom).find(p => p.topic.id === topic.id)!;
  return (
    <button
      type="button"
      data-testid="path-strip"
      onClick={() => openTopic(topic.id)}
      className="flex min-h-10 w-full items-center gap-2 text-left text-sm text-stone-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400 group-data-[landscape=true]/app:hidden group-data-[typing=true]/app:hidden"
    >
      <span
        className="icon-[lucide--chevron-left] -ml-1 size-5 shrink-0 text-mantis-400"
        aria-hidden
      />
      <span className="truncate font-semibold text-mantis-300">{topic.title}</span>
      <span className="ml-auto w-20 shrink-0">
        <StepBar done={done} current={step} />
      </span>
      <span className="shrink-0 text-xs">
        {step === null ? "Práctica" : `Paso ${step + 1} de ${STEPS}`}
      </span>
    </button>
  );
}
