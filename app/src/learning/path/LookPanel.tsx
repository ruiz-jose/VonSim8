import { looks } from "../looks";
import { type LookId, STEPS, type Topic } from "./topics";

/** «Mirá»: la explicación del tema. El botón para seguir va fijo abajo (LearningCenter). */
export function LookPanel({ topic, look }: { topic: Topic; look: LookId }) {
  const Look = looks[look];
  return (
    <div className="p-4">
      <p className="text-sm text-stone-300">
        <b className="text-mantis-300">Mirá</b> · Paso 1 de {STEPS}
      </p>
      <h3 className="mb-3 mt-0.5 text-xl font-bold leading-tight text-stone-50">
        {topic.look.title}
      </h3>
      <div className="flex flex-col gap-3.5 text-[15px] leading-relaxed text-stone-200">
        <Look />
      </div>
    </div>
  );
}
