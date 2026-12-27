import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

import { Diagram } from "./Diagram";
import { MiniTable, TableChoices, useMiniTable } from "./MiniTable";
import { readsProgram, shortAction, steps } from "./program";
import { Question } from "./Question";
import { SCREENS, STAGES } from "./screens";
import { Compare, Loop } from "./Views";

/**
 * El recorrido, una pantalla por vez: el dibujo arriba, una idea abajo y un
 * solo botón para seguir. En las pantallas con ejercicio, el botón aparece al
 * resolverlo.
 */
export function Tour({
  initial,
  onScreen,
  onClose,
  finish,
}: {
  initial: number;
  onScreen: (screen: number) => void;
  onClose: () => void;
  /** Botones de la última pantalla. */
  finish: React.ReactNode;
}) {
  const [index, setIndex] = useState(initial);
  // Lo que quedó atrás ya se resolvió: al volver no se pregunta de nuevo
  const [solvedUpTo, setSolvedUpTo] = useState(initial - 1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const screen = SCREENS[index];
  const exercise = screen.question !== undefined || screen.view === "table";
  const solved = exercise && solvedUpTo >= index;
  const done = (screen.done ?? 0) + (solved && screen.view === "diagram" ? 1 : 0);
  // El paso que se acaba de hacer, si esta pantalla hizo uno
  const before = screen.question ? screen.done : (SCREENS[index - 1]?.done ?? 0);
  const step = screen.view === "diagram" && done > before ? steps[done - 1] : null;

  const go = (to: number) => {
    setIndex(to);
    onScreen(to);
  };
  const solve = () => setSolvedUpTo(prev => Math.max(prev, index));

  const table = useMiniTable(solve);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    scrollRef.current?.scrollTo?.({ top: 0 });
  }, [index, solved]);

  return (
    <div
      data-testid="first-cycle-tour"
      // Con el celular acostado: el dibujo a la izquierda y todo lo demás a la derecha
      className="mx-auto flex size-full max-w-xl flex-col [@media(max-height:500px)]:grid [@media(max-height:500px)]:max-w-4xl [@media(max-height:500px)]:grid-cols-2 [@media(max-height:500px)]:grid-rows-[auto_minmax(0,1fr)_auto] sm:[@media(min-height:850px)]:my-auto sm:[@media(min-height:850px)]:max-h-[820px]"
    >
      <header className="shrink-0 px-3 pt-2 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-1">
        <div className="flex min-h-11 items-center justify-between gap-2">
          <p className="text-sm text-stone-300">
            <b className="text-stone-50">
              {screen.stage + 1}. {STAGES[screen.stage]}
            </b>{" "}
            · Tu primer ciclo
          </p>
          <button
            type="button"
            onClick={onClose}
            data-testid="first-cycle-close"
            className="flex min-h-11 items-center gap-1 px-1 text-sm text-stone-300 hover:text-white"
          >
            Salir
            <span className="icon-[lucide--x] size-5" aria-hidden="true" />
          </button>
        </div>
        <Progress index={index} />
      </header>

      <div
        ref={scrollRef}
        className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 [@media(max-height:500px)]:contents"
      >
        {/* La tabla es alta: la pregunta va arriba para que se vea */}
        <div
          className={clsx(
            screen.view === "table" && "order-last",
            "[@media(max-height:500px)]:col-start-1 [@media(max-height:500px)]:row-span-3 [@media(max-height:500px)]:row-start-1 [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:p-3",
          )}
        >
          {screen.view === "loop" && <Loop />}
          {screen.view === "diagram" && (
            <Diagram done={done} program={screen.program} parts={screen.parts} />
          )}
          {screen.view === "compare" && <Compare solved={solved} />}
          {screen.view === "table" && <MiniTable {...table} />}
          {screen.view === "end" && (
            <span className="icon-[lucide--party-popper] mx-auto mt-8 block size-20 text-amber-300 [@media(max-height:500px)]:mt-2" />
          )}
        </div>

        <div
          className={clsx(
            "px-1 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-2 [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-2",
            screen.view === "end" && "text-center",
          )}
        >
          <h2 ref={titleRef} tabIndex={-1} className="text-xl font-bold leading-tight outline-none">
            {screen.title}
          </h2>
          <div aria-live="polite">
            <p className="mt-1.5 text-base leading-relaxed text-stone-200">
              {solved ? screen.after : screen.body}
            </p>
            {step && (
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-stone-300">
                Se escribe
                {[shortAction(step), ...(readsProgram(step) ? ["IP ← IP + 1"] : [])].map(text => (
                  <code
                    key={text}
                    className="rounded-md bg-stone-800 px-1.5 py-0.5 font-mono text-[13px] font-bold text-stone-50"
                  >
                    {text}
                  </code>
                ))}
              </p>
            )}
          </div>
          {screen.question && !solved && (
            <div className="mt-3">
              <Question key={index} question={screen.question} onSolved={solve} />
            </div>
          )}
          {screen.view === "table" && !solved && <TableChoices {...table} />}
          {screen.view === "end" && finish}
        </div>
      </div>

      {screen.view !== "end" && (
        <footer className="flex shrink-0 gap-2 border-t border-stone-700 px-3 py-2 [@media(max-height:500px)]:col-start-2 [@media(max-height:500px)]:row-start-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            disabled={index === 0}
            className="h-12 rounded-xl border border-stone-600 px-4 font-semibold text-stone-100 active:bg-stone-700 disabled:opacity-40"
          >
            Atrás
          </button>
          {exercise && !solved ? (
            <p className="flex flex-1 items-center justify-center text-sm text-stone-300">
              {screen.view === "table" ? "Completá la tabla para seguir" : "Elegí para seguir"}
            </p>
          ) : (
            <button
              type="button"
              onClick={() => go(index + 1)}
              data-testid="first-cycle-next"
              className="h-12 flex-1 rounded-xl text-lg font-bold text-[#ffffff]"
              style={{ background: "#3b7a2a" }}
            >
              Siguiente
            </button>
          )}
        </footer>
      )}
    </div>
  );
}

/** Una barra por etapa, que se llena con sus pantallas. */
function Progress({ index }: { index: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Avance del recorrido"
      aria-valuemin={1}
      aria-valuemax={SCREENS.length}
      aria-valuenow={index + 1}
      className="grid grid-cols-5 gap-1"
    >
      {STAGES.map((name, stage) => {
        const first = SCREENS.findIndex(s => s.stage === stage);
        const total = SCREENS.filter(s => s.stage === stage).length;
        const seen = Math.min(Math.max(index + 1 - first, 0), total);
        return (
          <span key={name} className="h-1.5 overflow-hidden rounded-full bg-stone-700">
            <span
              className="block h-full rounded-full bg-mantis-500 transition-[width] duration-300"
              style={{ width: `${(seen / total) * 100}%` }}
            />
          </span>
        );
      })}
    </div>
  );
}
