import clsx from "clsx";

import type { TraceStep } from "@/trace/build-trace";

import { FETCH, instructionSteps, rows, shortAction } from "./program";

/** La idea del ciclo: buscar, ejecutar y volver a empezar. */
export function Loop() {
  return (
    <div className="mx-auto flex max-w-xs flex-col items-center py-4 text-center">
      <LoopStep
        icon="icon-[lucide--search]"
        title="Búsqueda"
        text="Trae una instrucción de la memoria"
        className="border-blue-500 bg-blue-500/15 text-blue-300"
      />
      <span className="icon-[lucide--arrow-down] my-1.5 size-7 text-stone-400" />
      <LoopStep
        icon="icon-[lucide--play]"
        title="Ejecución"
        text="Hace lo que pide la instrucción"
        className="border-green-500 bg-green-500/15 text-green-300"
      />
      <p className="mt-3 flex items-center gap-2 text-stone-300">
        <span className="icon-[lucide--repeat] size-5" />y vuelve a empezar
      </p>
    </div>
  );
}

function LoopStep({
  icon,
  title,
  text,
  className,
}: {
  icon: string;
  title: string;
  text: string;
  className: string;
}) {
  return (
    <div className={clsx("w-full rounded-2xl border-2 px-4 py-3", className)}>
      <p className="flex items-center justify-center gap-2 text-xl font-bold">
        <span className={clsx(icon, "size-5")} />
        {title}
      </p>
      <p className="mt-0.5 text-sm text-stone-200">{text}</p>
    </div>
  );
}

/** Los pasos de MOV y de ADD en columnas. Al responder se marca lo que es igual. */
export function Compare({ solved }: { solved: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[0, 1].map(index => {
        const steps = instructionSteps(index);
        return (
          <section
            key={index}
            aria-label={rows[index].text}
            className="min-w-0 rounded-2xl border border-stone-700 bg-stone-900 p-2.5"
          >
            <h3 className="mb-2 text-center font-mono font-bold text-mantis-300">
              {rows[index].text}
            </h3>
            <Steps title="Búsqueda" steps={steps.slice(0, FETCH)} equal={solved} />
            <Steps title="Ejecución" steps={steps.slice(FETCH)} />
          </section>
        );
      })}
    </div>
  );
}

function Steps({
  title,
  steps,
  equal = false,
}: {
  title: "Búsqueda" | "Ejecución";
  steps: TraceStep[];
  equal?: boolean;
}) {
  const fetching = title === "Búsqueda";
  return (
    <div
      className={clsx(
        "mb-2 rounded-xl border-2 p-1.5 last:mb-0",
        equal ? "border-amber-300 bg-blue-500/15" : "border-transparent",
      )}
    >
      <p
        className={clsx(
          "flex items-center gap-1 text-xs font-bold",
          fetching ? "text-blue-300" : "text-green-300",
        )}
      >
        {title}
        {equal && <span className="text-amber-200">· igual</span>}
      </p>
      <ol className="mt-0.5 space-y-0.5 whitespace-nowrap font-mono text-xs leading-5 text-stone-100 min-[400px]:text-[13px]">
        {steps.map(step => (
          <li key={step.cycle}>{shortAction(step)}</li>
        ))}
      </ol>
    </div>
  );
}
