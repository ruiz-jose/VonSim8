import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import type { QuestionData } from "./screens";

/** Pregunta con opciones: al fallar explica por qué y se puede volver a elegir. */
export function Question({ question, onSolved }: { question: QuestionData; onSolved: () => void }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const last = wrong.at(-1);
  const hintRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (last !== undefined) hintRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [last]);

  return (
    <div role="group" aria-label={question.text}>
      <p className="mb-2 text-sm font-semibold text-stone-300">{question.text}</p>
      <div className="grid grid-cols-3 gap-2">
        {question.options.map((option, index) => {
          const failed = wrong.includes(index);
          return (
            <button
              key={option.text}
              type="button"
              disabled={failed}
              onClick={() => (option.hint ? setWrong(prev => [...prev, index]) : onSolved())}
              className={clsx(
                "min-h-14 rounded-xl border-2 px-1.5 py-1 text-[15px] font-semibold leading-tight",
                failed
                  ? "border-red-500/60 bg-red-500/10 text-stone-400 line-through"
                  : "border-stone-600 bg-stone-800 text-stone-50 active:bg-stone-700",
              )}
            >
              {option.text}
            </button>
          );
        })}
      </div>
      <p
        ref={hintRef}
        role="status"
        className="mt-2 text-sm leading-snug text-red-200 empty:hidden"
      >
        {last !== undefined && question.options[last].hint}
      </p>
    </div>
  );
}
