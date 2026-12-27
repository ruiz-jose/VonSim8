import type { Syntax } from "@vonsim/assembler";
import clsx from "clsx";
import { useAtom } from "jotai";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";

import { REGISTER_TONES } from "@/computer/cpu/CpuRegister";
import { Dialog } from "@/share/Dialog";

import {
  buildTrace,
  type Trace,
  TRACE_REGISTERS,
  type TraceMemoryRow,
  type TraceRegister,
  type TraceState,
  type TraceStep,
} from "./build-trace";
import {
  type CellError,
  checkStep,
  completeStep,
  type Entries,
  hex,
  initialValues,
  resumeProgress,
  startProgress,
  type TraceProgress,
  traceProgressAtom,
  writtenRegisters,
} from "./progress";

const COLUMNS = "grid grid-cols-[1.75rem_repeat(4,minmax(0,1fr))] gap-1.5";
const KEYS = [..."0123456789ABCDEF"];
const PHASE_TEXT = { Búsqueda: "text-blue-300", Ejecución: "text-green-300" } as const;
const PHASE_BORDER = { Búsqueda: "border-blue-500", Ejecución: "border-green-500" } as const;
/** Intentos fallidos antes de ofrecer la respuesta. */
const MISSES_TO_REVEAL = 2;

type Props = {
  source: string;
  syntax: Syntax;
  /** Esconde la operación de cada paso hasta completarlo o equivocarse. */
  hideSteps?: boolean;
  onClose: () => void;
  /** Se completó el último paso. */
  onComplete?: (progress: TraceProgress) => void;
  /** Qué hacer si se usó «Ver la respuesta» (solo en las misiones). */
  revealedNote?: string;
};

/**
 * Tabla de seguimiento para completar: el alumno anota cómo quedan IP, MAR,
 * MBR e IR después de cada paso del ciclo de instrucción y se le marcan los
 * errores. Solo se escribe lo que cambia. El teclado es propio, para que en el
 * celular el del sistema no tape la tabla.
 */
export function TraceDialog({ source, syntax, ...props }: Props) {
  const { trace, error } = useMemo(() => buildTrace(source, syntax), [source, syntax]);
  return (
    <Dialog
      title="Tabla de seguimiento"
      icon="icon-[lucide--table-2]"
      onClose={props.onClose}
      testId="trace-dialog"
      className={trace ? "h-full max-w-xl sm:max-h-[820px]" : "max-w-sm"}
    >
      {trace ? (
        <TraceTable trace={trace} source={source} {...props} />
      ) : (
        <p className="p-4 text-sm leading-relaxed text-stone-200">{error}</p>
      )}
    </Dialog>
  );
}

function TraceTable({
  trace,
  source,
  hideSteps = false,
  onClose,
  onComplete,
  revealedNote,
}: { trace: Trace } & Omit<Props, "syntax">) {
  const [saved, setSaved] = useAtom(traceProgressAtom);
  const progress = resumeProgress(saved, source, trace);
  const [entries, setEntries] = useState<Entries>({});
  const [selected, setSelected] = useState<TraceRegister | null>(null);
  const [errors, setErrors] = useState<CellError[]>([]);
  const [praise, setPraise] = useState(false);
  const activeRef = useRef<HTMLDivElement>(null);

  const step = trace.steps[progress.done] as TraceStep | undefined;
  const state = step?.before ?? trace.steps[trace.steps.length - 1].after;
  const empty = Object.values(entries).every(value => !value);
  const showAction = !hideSteps || progress.misses > 0;

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [progress.done, errors]);

  const advance = (next: TraceProgress) => {
    setSaved(next);
    setEntries({});
    setErrors([]);
    setSelected(null);
    if (next.done === trace.steps.length) onComplete?.(next);
  };

  const check = () => {
    if (!step) return;
    const wrong = checkStep(step, entries);
    setPraise(wrong.length === 0);
    if (wrong.length === 0) return advance(completeStep(progress));
    setErrors(wrong);
    setSaved({ ...progress, misses: progress.misses + 1 });
  };

  const reveal = () => {
    setPraise(false);
    advance(completeStep(progress, true));
  };

  const edit = (change: (value: string) => string) => {
    if (!selected || !step) return;
    setPraise(false);
    setErrors(prev => prev.filter(error => error.register !== selected));
    setEntries(prev => ({ ...prev, [selected]: change(prev[selected] ?? "") }));
  };
  const type = (digit: string) => edit(value => (value.length < 2 ? value + digit : digit));
  const erase = () => edit(value => value.slice(0, -1));

  const restart = () => {
    setPraise(false);
    setErrors([]);
    setEntries({});
    setSelected(null);
    setSaved(startProgress(source));
  };

  // En la compu también se puede usar el teclado
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || !step) return;
    const target = event.target as HTMLElement;
    const otherButton = target instanceof HTMLButtonElement && !target.dataset.register;
    if (/^[0-9a-f]$/i.test(event.key)) type(event.key.toUpperCase());
    else if (event.key === "Backspace") erase();
    else if (event.key === "Enter" && !otherButton) check();
    else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      const from = selected ? TRACE_REGISTERS.indexOf(selected) : -1;
      const to = event.key === "ArrowRight" ? from + 1 : Math.max(from, 1) - 1;
      setSelected(TRACE_REGISTERS[Math.min(to, TRACE_REGISTERS.length - 1)]);
    } else return;
    event.preventDefault();
    // Que los atajos del simulador no reciban la tecla
    event.stopPropagation();
  };
  const onKeyDownRef = useRef(onKeyDown);
  useEffect(() => {
    onKeyDownRef.current = onKeyDown;
  });
  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDownRef.current(event);
    document.addEventListener("keydown", listener, true);
    return () => document.removeEventListener("keydown", listener, true);
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col [@media(max-height:500px)]:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Memory rows={trace.rows} state={state} step={step} />
        <Context trace={trace} state={state} />

        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-3 pb-2">
          <div
            className={clsx(
              COLUMNS,
              "sticky top-0 z-10 bg-stone-900 pb-1.5 pt-2 font-mono text-xs",
            )}
          >
            <span className="self-center text-center font-sans text-[10px] text-stone-400">
              Paso
            </span>
            {TRACE_REGISTERS.map(name => (
              <span
                key={name}
                className={clsx("rounded-md py-1 text-center font-bold", REGISTER_TONES[name].name)}
              >
                {name}
              </span>
            ))}
          </div>
          <Row label="–" values={initialValues(trace)} note="Antes de empezar" />
          {trace.steps.slice(0, progress.done).map((done, i) => (
            <Fragment key={i}>
              <StepHeading step={done} previous={trace.steps[i - 1]} />
              <Row
                label={done.cycle}
                values={done.after.registers}
                changed={writtenRegisters(done)}
                note={done.action}
                phase={done.phase}
              />
            </Fragment>
          ))}
          {step && (
            <div ref={activeRef} data-testid="trace-active">
              <StepHeading step={step} previous={trace.steps[progress.done - 1]} />
              <div className="rounded-xl border border-amber-300/60 bg-amber-950/20 p-1.5">
                <p className="px-1 pb-1.5 font-mono text-xs font-bold text-stone-100">
                  {showAction ? step.action : "¿Qué hace la CPU en este paso?"}
                </p>
                <div className={COLUMNS}>
                  <span
                    className={clsx(
                      "flex items-center justify-center font-mono text-sm font-bold",
                      PHASE_TEXT[step.phase],
                    )}
                  >
                    {step.cycle}
                  </span>
                  {TRACE_REGISTERS.map(name => (
                    <Cell
                      key={name}
                      name={name}
                      before={step.before.registers[name]}
                      entry={entries[name] ?? ""}
                      selected={selected === name}
                      wrong={errors.some(error => error.register === name)}
                      onSelect={() => setSelected(name)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-stone-700/60 bg-stone-900 px-3 pb-3 pt-2 [@media(max-height:500px)]:w-[44%] [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:border-l [@media(max-height:500px)]:border-t-0">
        {step ? (
          <>
            <div
              role="status"
              data-testid="trace-message"
              className="mb-2 min-h-9 text-[13px] leading-snug"
            >
              {errors.length > 0 ? (
                <div className="text-red-200">
                  <p className="font-semibold">{errors.map(e => e.message).join(" ")}</p>
                  {step.explanation && <p className="mt-0.5 text-stone-200">{step.explanation}</p>}
                </div>
              ) : praise ? (
                <p className="font-semibold text-mantis-300">✔ Bien. Seguí con el próximo paso.</p>
              ) : (
                <p className="text-stone-300">
                  Tocá los registros que cambian en este paso y escribí su nuevo valor en
                  hexadecimal. Los demás, dejalos como están.
                </p>
              )}
            </div>
            <div
              className="grid grid-cols-8 gap-1.5"
              // Sin foco en las teclas: Enter comprueba y no repite el último número
              onMouseDown={e => e.preventDefault()}
              role="group"
              aria-label="Teclado hexadecimal"
            >
              {KEYS.map(key => (
                <button
                  key={key}
                  type="button"
                  disabled={!selected}
                  onClick={() => type(key)}
                  className="h-10 rounded-lg bg-stone-700 font-mono text-lg font-bold text-stone-50 active:bg-stone-600 disabled:opacity-40"
                >
                  {key}
                </button>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={erase}
                disabled={!selected || !entries[selected]}
                aria-label="Borrar"
                className="flex h-11 w-14 shrink-0 items-center justify-center rounded-xl border border-stone-600 text-stone-100 active:bg-stone-700 disabled:opacity-40"
              >
                <span className="icon-[lucide--delete] size-5" />
              </button>
              {progress.misses >= MISSES_TO_REVEAL && (
                <button
                  type="button"
                  onClick={reveal}
                  className="h-11 rounded-xl border border-amber-400/50 px-3 text-sm font-semibold text-amber-200 active:bg-amber-500/15"
                >
                  Ver la respuesta
                </button>
              )}
              <PrimaryButton onClick={check} testId="trace-check">
                {empty ? "Ninguno cambia" : "Comprobar"}
              </PrimaryButton>
            </div>
          </>
        ) : (
          <Finished
            trace={trace}
            progress={progress}
            note={progress.revealed > 0 ? revealedNote : undefined}
            onRestart={restart}
            onClose={onClose}
          />
        )}
      </div>
    </div>
  );
}

function PrimaryButton({
  onClick,
  testId,
  children,
}: React.PropsWithChildren<{ onClick: () => void; testId?: string }>) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      // Colores fijos en los dos temas, como el botón principal de la barra de ejecución
      className="h-11 min-w-0 flex-1 rounded-xl px-2 font-bold text-[#ffffff]"
      style={{ background: "#3b7a2a" }}
    >
      {children}
    </button>
  );
}

/** El programa y sus variables, con las direcciones: de acá salen los valores que se leen. */
function Memory({
  rows,
  state,
  step,
}: {
  rows: TraceMemoryRow[];
  state: TraceState;
  step: TraceStep | undefined;
}) {
  const currentRef = useRef<HTMLLIElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const address = step?.address;
  useEffect(() => {
    const [list, row] = [listRef.current, currentRef.current];
    if (list && row) list.scrollTop = row.offsetTop - list.clientHeight / 2 + row.clientHeight / 2;
  }, [address]);

  return (
    <section aria-label="Memoria" className="shrink-0 px-3 pt-2">
      <ul
        ref={listRef}
        className="scrollbar-thin relative max-h-[168px] overflow-y-auto rounded-xl border border-stone-700 bg-stone-950/60 py-1 font-mono text-[13px] [@media(max-height:500px)]:max-h-[84px]"
      >
        {rows.map(row => {
          const current = row.kind === "code" && row.address === address;
          return (
            <li
              key={`${row.kind}-${row.address}`}
              ref={current ? currentRef : undefined}
              aria-current={current ? "step" : undefined}
              className={clsx("flex items-baseline gap-2 px-2 py-px", current && "bg-stone-700/70")}
            >
              <span className="w-8 shrink-0 text-stone-400">{hex(row.address)}h</span>
              <span
                className={clsx(
                  "min-w-0 flex-1 truncate",
                  row.kind === "code" && "text-stone-100",
                  row.kind === "data" && "text-emerald-300",
                  row.kind === "stack" && "text-yellow-300",
                )}
              >
                {row.text}
              </span>
              <span className="flex max-w-[60%] flex-wrap justify-end gap-x-1.5 font-bold text-stone-50">
                {state.memory.slice(row.address, row.address + row.length).map((byte, i) => (
                  <span key={i} title={`Celda ${hex(row.address + i)}h`}>
                    {hex(byte)}
                  </span>
                ))}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Los otros registros que usa el programa, que se completan solos. */
function Context({ trace, state }: { trace: Trace; state: TraceState }) {
  if (trace.context.length === 0 && !trace.usesFlags) return null;
  const { ZF, CF, SF, OF } = state.flags;
  return (
    <div
      data-testid="trace-context"
      className="flex shrink-0 flex-wrap gap-x-3 gap-y-0.5 px-4 pt-1.5 font-mono text-[13px] text-stone-300"
    >
      {trace.context.map(name => (
        <span key={name}>
          {name} <b className="text-stone-50">{hex(state.registers[name])}</b>
        </span>
      ))}
      {trace.usesFlags && (
        <span>
          Z={ZF ? 1 : 0} C={CF ? 1 : 0} S={SF ? 1 : 0} O={OF ? 1 : 0}
        </span>
      )}
    </div>
  );
}

/** Al cambiar de instrucción o de fase, el título del grupo. */
function StepHeading({ step, previous }: { step: TraceStep; previous?: TraceStep }) {
  const newInstruction = step.instruction !== previous?.instruction;
  if (!newInstruction && step.phase === previous.phase) return null;
  return (
    <p className="flex items-baseline gap-2 pb-1 pt-2 text-xs">
      {newInstruction && (
        <b className="truncate font-mono text-[13px] text-mantis-300">{step.text}</b>
      )}
      <span className={clsx("font-semibold", PHASE_TEXT[step.phase])}>{step.phase}</span>
    </p>
  );
}

function Row({
  label,
  values,
  changed = [],
  note,
  phase,
}: {
  label: React.ReactNode;
  values: Record<TraceRegister, number>;
  changed?: TraceRegister[];
  note: string;
  phase?: TraceStep["phase"];
}) {
  return (
    <div
      className={clsx("mb-1 border-l-2 pb-0.5", phase ? PHASE_BORDER[phase] : "border-stone-600")}
    >
      <div className={clsx(COLUMNS, "font-mono")}>
        <span className="text-center text-xs leading-6 text-stone-400">{label}</span>
        {TRACE_REGISTERS.map(name => (
          <span
            key={name}
            className={clsx(
              "rounded text-center text-[15px] leading-6",
              changed.includes(name)
                ? "bg-mantis-500/20 font-bold text-stone-50"
                : "text-stone-400",
            )}
          >
            {hex(values[name])}
          </span>
        ))}
      </div>
      <p className="truncate pl-2 font-mono text-[11px] text-stone-400">{note}</p>
    </div>
  );
}

function Cell({
  name,
  before,
  entry,
  selected,
  wrong,
  onSelect,
}: {
  name: TraceRegister;
  before: number;
  entry: string;
  selected: boolean;
  wrong: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      data-register={name}
      aria-pressed={selected}
      aria-invalid={wrong}
      aria-label={
        entry ? `${name}: escribiste ${entry}` : `${name}: tiene ${hex(before)}, sin cambios`
      }
      onClick={onSelect}
      onFocus={onSelect}
      className={clsx(
        "relative h-11 min-w-0 rounded-lg border-2 font-mono text-xl font-bold outline-none",
        entry ? "text-stone-50" : "font-normal text-stone-500",
        wrong ? "border-red-500 bg-red-500/25" : clsx("bg-stone-800", REGISTER_TONES[name].border),
        selected && "ring-2 ring-amber-300",
      )}
    >
      {entry || hex(before)}
      {wrong && (
        <span
          aria-hidden="true"
          className="icon-[lucide--x] absolute right-0.5 top-0.5 size-3.5 text-red-400"
        />
      )}
    </button>
  );
}

function Finished({
  trace,
  progress,
  note,
  onRestart,
  onClose,
}: {
  trace: Trace;
  progress: TraceProgress;
  note?: string;
  onRestart: () => void;
  onClose: () => void;
}) {
  const total = trace.steps.length;
  return (
    <div data-testid="trace-finished" className="text-sm leading-snug text-stone-200">
      <p className="text-base font-bold text-mantis-300">✔ ¡Tabla completa!</p>
      <p className="mt-1">
        {progress.firstTry === total
          ? `Los ${total} pasos te salieron bien en el primer intento.`
          : `${progress.firstTry} de ${total} pasos te salieron bien en el primer intento.`}
      </p>
      {note && <p className="mt-1 text-amber-200">{note}</p>}
      {trace.end === "limit" && (
        <p className="mt-1 text-stone-300">El programa sigue, pero la tabla llega hasta acá.</p>
      )}
      {trace.end === "unsupported" && (
        <p className="mt-1 text-stone-300">
          La tabla llega hasta acá: {trace.stoppedAt ? `${trace.stoppedAt} ` : "lo que sigue "}
          usa dispositivos o interrupciones. Para verlo, ejecutá el programa paso a paso.
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onRestart}
          className="h-11 rounded-xl border border-stone-600 px-4 font-semibold text-stone-100 active:bg-stone-700"
        >
          Hacerla de nuevo
        </button>
        <PrimaryButton onClick={onClose}>Listo</PrimaryButton>
      </div>
    </div>
  );
}
