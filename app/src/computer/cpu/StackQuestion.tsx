import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useState } from "react";

import { memoryAtom, programAddressesAtom } from "@/computer/memory/state";

import { buildStackQuiz } from "./stack-quiz";
import { registerAtoms } from "./state";

/**
 * Pregunta de pila del modo práctica: aparece antes de PUSH, POP, CALL, RET,
 * INT o IRET y se corrige al instante.
 */
export function StackQuestion() {
  const ip = Number(useAtomValue(registerAtoms.IP).valueOf());
  const sp = Number(useAtomValue(registerAtoms.SP).valueOf());
  const al = Number(useAtomValue(registerAtoms.AL).valueOf());
  const bl = Number(useAtomValue(registerAtoms.BL).valueOf());
  const cl = Number(useAtomValue(registerAtoms.CL).valueOf());
  const dl = Number(useAtomValue(registerAtoms.DL).valueOf());
  const memory = useAtomValue(memoryAtom);
  const programAddresses = useAtomValue(programAddressesAtom);
  // La respuesta elegida vale para esta instrucción y este estado de la pila
  const [chosen, setChosen] = useState<{ key: string; index: number } | null>(null);

  const entry = programAddresses.find(e => e.address === ip && e.mnemonic);
  if (!entry?.mnemonic) return null;
  const operand = entry.name.trim().split(/\s+/)[1]?.replace(/,$/, "").toUpperCase() ?? null;

  const quiz = buildStackQuiz({
    mnemonic: entry.mnemonic,
    operand,
    ip,
    sp,
    memory: memory.map(byte => Number(byte.unsigned)),
    registers: { AL: al, BL: bl, CL: cl, DL: dl },
  });
  if (!quiz) return null;

  const key = `${ip}-${sp}`;
  const answer = chosen?.key === key ? chosen.index : null;
  const answered = answer !== null;
  const right = answered && quiz.options[answer].correct;

  return (
    <li
      className="ml-6 list-none rounded-lg border border-yellow-400/60 bg-yellow-950/30 px-3 py-2"
      role="group"
      aria-label="Pregunta de práctica sobre la pila"
    >
      <p className="mb-1.5 text-xs font-bold text-yellow-200">
        <span aria-hidden="true">🥞 </span>
        {quiz.prompt}
      </p>
      <div className="flex flex-col gap-1">
        {quiz.options.map((option, index) => (
          <button
            key={option.text}
            type="button"
            disabled={answered}
            aria-pressed={answer === index}
            onClick={() => setChosen({ key, index })}
            className={clsx(
              "rounded border px-2 py-1 text-left text-xs transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300",
              !answered &&
                "border-stone-500 bg-stone-800 text-stone-100 hover:border-yellow-300 hover:bg-stone-700",
              answered && option.correct && "border-green-400 bg-green-800/50 text-green-50",
              answered &&
                !option.correct &&
                answer === index &&
                "border-red-400 bg-red-900/50 text-red-50",
              answered &&
                !option.correct &&
                answer !== index &&
                "border-stone-600 bg-stone-800 text-stone-400",
            )}
          >
            {option.text}
          </button>
        ))}
      </div>
      {answered && (
        <p
          className={clsx(
            "mt-1.5 text-[11px] leading-snug",
            right ? "text-green-200" : "text-red-200",
          )}
        >
          <b>{right ? "✓ ¡Bien! " : "✗ No. "}</b>
          <span className="text-stone-300">{quiz.explanation}</span>
        </p>
      )}
    </li>
  );
}
