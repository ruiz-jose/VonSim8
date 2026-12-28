import clsx from "clsx";
import type { ReactNode } from "react";

/** Botón principal: uno solo por pantalla. Color fijo en los dos temas. */
export function MainButton({
  onClick,
  children,
  testId,
}: {
  onClick: () => void;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      className="min-h-12 w-full rounded-xl px-4 py-2 text-base font-bold leading-tight text-[#ffffff] focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-900"
      style={{ background: "#3b7a2a" }}
    >
      {children}
    </button>
  );
}

/** Los cinco pasos de un tema: hechos, el que toca y los que faltan. */
export function StepBar({ done, current }: { done: boolean[]; current: number | null }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {done.map((isDone, i) => (
        <span
          key={i}
          className={clsx(
            "h-1.5 flex-1 rounded-full",
            isDone ? "bg-mantis-500" : i === current ? "bg-mantis-500/50" : "bg-stone-700",
          )}
        />
      ))}
    </div>
  );
}

/** Opciones de una sola elección, grandes para el dedo. */
export function Choices<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; text: ReactNode }[];
  value: T;
  /** `T & {}`: que T salga de `value` y no de esta función. */
  onChange: (value: T & {}) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-sm text-stone-300">{label}</p>
      <div className="flex gap-2">
        {options.map(option => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={clsx(
              "min-h-11 flex-1 rounded-lg border-2 px-1 font-mono text-base font-bold text-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
              option.value === value
                ? "border-mantis-500 bg-mantis-500/20"
                : "border-stone-600 bg-stone-800",
            )}
          >
            {option.text}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Recuadro donde está lo que se puede tocar. */
export function Box({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3.5 rounded-xl border border-stone-600 bg-stone-800/40 p-3.5">
      {children}
    </div>
  );
}

export function Code({ children }: { children: ReactNode }) {
  return (
    <code className="whitespace-nowrap rounded bg-stone-800 px-1 font-mono text-[0.92em] font-bold text-stone-50">
      {children}
    </code>
  );
}
