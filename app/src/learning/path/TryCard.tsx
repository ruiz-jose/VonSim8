import { useAtomValue, useSetAtom } from "jotai";

import { activeMissionIdAtom, findMission } from "@/missions/state";

import { PathStrip } from "./PathStrip";
import { finishStep, pathProgressAtom, tryingAtom } from "./state";
import { findTopic, stepTitle, type Topic } from "./topics";

/** Tema cuyo «Probá» está en curso; una misión abierta tiene prioridad. */
function useTrying(): Topic | null {
  const trying = useAtomValue(tryingAtom);
  const inMission = findMission(useAtomValue(activeMissionIdAtom)) !== null;
  return inMission ? null : findTopic(trying);
}

/** «Probá» en curso, arriba del editor: qué programa es y el botón para seguir. */
export function TryCard() {
  const setTrying = useSetAtom(tryingAtom);
  const topic = useTrying();
  if (!topic) return null;

  return (
    <section
      aria-label={`Probá: ${stepTitle(topic, 1)}`}
      data-testid="try-card"
      className="border-b border-sky-500/30 bg-sky-950/40 px-3 pb-2 text-sm"
    >
      <PathStrip topic={topic} step={1} />
      <div className="flex items-start gap-2 group-data-[typing=true]/app:hidden">
        <span className="icon-[lucide--play] mt-0.5 size-4 shrink-0 text-sky-400" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-sky-100">Probá: {stepTitle(topic, 1)}</p>
          <p className="text-stone-200">Ejecutalo y mirá qué hace. No hay que escribir nada.</p>
        </div>
        <button
          type="button"
          onClick={() => setTrying(null)}
          title="Cerrar"
          aria-label="Cerrar este paso"
          className="rounded p-1 text-stone-400 hover:bg-stone-800 hover:text-white"
        >
          <span className="icon-[lucide--x] size-4" />
        </button>
      </div>
      <div className="mt-2 group-data-[typing=true]/app:hidden">
        <ContinueTry topic={topic} />
      </div>
    </section>
  );
}

/** Al terminar el programa en el celular, el mismo botón, sin volver al editor. */
export function TryFinished() {
  const topic = useTrying();
  return topic ? (
    <div className="mt-2">
      <ContinueTry topic={topic} />
    </div>
  ) : null;
}

function ContinueTry({ topic }: { topic: Topic }) {
  const { done } = useAtomValue(pathProgressAtom).find(p => p.topic.id === topic.id)!;
  // El que sigue, dando por hecho este
  const step = done.findIndex((isDone, i) => !isDone && i !== 1);
  return (
    <button
      type="button"
      data-testid="try-continue"
      onClick={() => finishStep(topic, 1)}
      className="flex min-h-9 items-center gap-1.5 rounded-lg bg-mantis-600 px-3 py-1 font-medium text-white hover:bg-mantis-500 focus:outline-none focus:ring-2 focus:ring-mantis-300"
    >
      {step < 0 ? "Terminar el tema" : `Seguir: ${stepTitle(topic, step)}`}
      <span className="icon-[lucide--arrow-right] size-4 shrink-0" aria-hidden />
    </button>
  );
}
