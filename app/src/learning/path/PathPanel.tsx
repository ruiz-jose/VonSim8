import clsx from "clsx";
import { useAtomValue } from "jotai";

import { MainButton } from "../ui";
import { nextStepAtom, openStep, openTopic, pathProgressAtom } from "./state";
import { STEP_KINDS, STEPS, stepTitle } from "./topics";

/** Pantalla inicial de «Aprender»: el paso que sigue y los siete temas. */
export function PathPanel() {
  const progress = useAtomValue(pathProgressAtom);
  const next = useAtomValue(nextStepAtom);
  const started = progress.some(p => p.count > 0);

  return (
    <div className="p-4">
      <section
        aria-label="Tu próximo paso"
        className="rounded-2xl border border-mantis-500 bg-mantis-500/15 p-4"
      >
        {next ? (
          <>
            <p className="text-sm text-stone-200">
              {started ? "Seguí donde dejaste" : "Empezá por acá"}
            </p>
            <p className="mt-0.5 text-xl font-bold text-stone-50">{next.topic.title}</p>
            <p className="mb-3 mt-0.5 text-sm text-stone-200">
              Paso {next.step + 1} de {STEPS} · {STEP_KINDS[next.step]}:{" "}
              {stepTitle(next.topic, next.step)}
            </p>
            <MainButton onClick={() => openStep(next.topic, next.step)} testId="path-next">
              {started ? "Continuar" : "Empezar"}
            </MainButton>
          </>
        ) : (
          <>
            <p className="text-xl font-bold text-stone-50">¡Completaste los siete temas!</p>
            <p className="mt-1 text-sm text-stone-200">
              Podés repasar cualquiera o seguir con «Para practicar más».
            </p>
          </>
        )}
      </section>

      <h3 className="mb-1 mt-5 text-sm font-bold text-stone-300">Tu camino</h3>
      <ol>
        {progress.map(({ topic, count, complete }, i) => {
          const current = next?.topic.id === topic.id;
          return (
            <li key={topic.id} className="relative">
              {i > 0 && (
                <span aria-hidden className="absolute left-[17px] top-0 h-1/2 w-0.5 bg-stone-700" />
              )}
              {i < progress.length - 1 && (
                <span
                  aria-hidden
                  className="absolute bottom-0 left-[17px] h-1/2 w-0.5 bg-stone-700"
                />
              )}
              <button
                type="button"
                data-testid={`topic-${topic.id}`}
                onClick={() => openTopic(topic.id)}
                className="relative flex min-h-[58px] w-full items-center gap-3 rounded-lg py-1.5 pr-1 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
              >
                <span
                  aria-hidden
                  className={clsx(
                    "flex size-9 shrink-0 items-center justify-center rounded-full border-2 font-bold",
                    complete
                      ? "border-[#3b7a2a] bg-[#3b7a2a] text-[#ffffff]"
                      : current
                        ? "border-mantis-500 bg-stone-900 text-mantis-300"
                        : "border-stone-500 bg-stone-900 text-stone-300",
                  )}
                >
                  {complete ? <span className="icon-[lucide--check] size-5" /> : i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={clsx(
                      "block text-base text-stone-50",
                      current ? "font-bold" : "font-medium",
                    )}
                  >
                    {topic.title}
                  </span>
                  <span className="block text-sm text-stone-300">
                    {complete
                      ? "Completo"
                      : count > 0
                        ? `${count} de ${STEPS} pasos hechos`
                        : topic.summary}
                  </span>
                </span>
                {complete && (
                  <span
                    role="img"
                    aria-label={`Insignia: ${topic.badge}`}
                    title={`Insignia: ${topic.badge}`}
                    className="icon-[lucide--award] size-5 shrink-0 text-amber-300"
                  />
                )}
                <span
                  aria-hidden
                  className="icon-[lucide--chevron-right] size-4 shrink-0 text-stone-400"
                />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
