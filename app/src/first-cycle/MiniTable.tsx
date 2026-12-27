import clsx from "clsx";
import { Fragment, useEffect, useRef, useState } from "react";

import { REGISTER_TONES } from "@/computer/cpu/CpuRegister";
import { hex } from "@/trace/progress";

import { MemoryStrip } from "./Diagram";
import { FETCH, instructionSteps, readsProgram, shortAction } from "./program";

const COLUMNS = ["IP", "MAR", "MBR", "AL"] as const;
const execution = instructionSteps(2).slice(FETCH);
const start = execution[0].before.registers;

type Blank = { row: number; register: (typeof COLUMNS)[number]; options: number[]; hint: string };

/** Casilleros para completar, en orden. */
export const BLANKS: Blank[] = [
  {
    row: 0,
    register: "MAR",
    options: [0x04, 0x05, 0x01],
    hint: "MAR recibe lo que tiene IP. Miralo en la fila de arriba.",
  },
  {
    row: 1,
    register: "MBR",
    options: [0x01, 0x05, 0x72],
    hint: "Buscá en la memoria la celda que dice MAR: a MBR llega lo que hay adentro.",
  },
  {
    row: 1,
    register: "IP",
    options: [0x05, 0x04, 0x06],
    hint: "Cada vez que se lee un byte de la instrucción, a IP se le suma 1.",
  },
  {
    row: 2,
    register: "AL",
    options: [0x09, 0x07, 0x01],
    hint: "La ALU le resta a AL lo que hay en MBR.",
  },
];

/** Avance de la tabla: cuántos casilleros completó y qué valores ya falló en el actual. */
export function useMiniTable(onSolved: () => void) {
  const [filled, setFilled] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const blank = BLANKS[filled] as Blank | undefined;

  const choose = (value: number) => {
    if (value !== execution[blank.row].after.registers[blank.register]) {
      setWrong(prev => [...prev, value]);
      return;
    }
    setWrong([]);
    setFilled(filled + 1);
    if (filled + 1 === BLANKS.length) onSolved();
  };

  return { filled, wrong, blank, choose };
}

type Table = ReturnType<typeof useMiniTable>;

/** Tabla corta: los tres pasos de la ejecución, con cuatro valores para completar. */
export function MiniTable({ filled, blank }: Table) {
  // Con el celular acostado no entran todas las filas: acompañar al casillero
  const activeRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (filled > 0) activeRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [filled]);
  const { IP, MAR } = blank ? execution[blank.row].before.registers : execution[2].after.registers;

  return (
    <div className="space-y-2">
      <MemoryStrip program={3} ip={IP} mar={MAR} />
      <div className="grid grid-cols-4 gap-x-2 gap-y-1 rounded-2xl border border-stone-700 bg-stone-900 p-2.5 text-center font-mono">
        {COLUMNS.map(name => (
          <b key={name} className={clsx("rounded-md text-sm", REGISTER_TONES[name].name)}>
            {name}
          </b>
        ))}
        {COLUMNS.map(name => (
          <span key={name} className="text-stone-400">
            {hex(start[name])}
          </span>
        ))}
        {execution.map((step, row) => (
          <Fragment key={step.action}>
            <span className="col-span-4 mt-1 truncate border-t border-stone-800 pt-1 text-left text-xs text-green-300">
              {shortAction(step)}
              {readsProgram(step) && " · IP ← IP + 1"}
            </span>
            {COLUMNS.map(name => {
              const index = BLANKS.findIndex(b => b.row === row && b.register === name);
              const active = index === filled;
              const last = Math.min(filled, BLANKS.length - 1);
              // Las filas que siguen quedan vacías: mostrarían las respuestas
              const known = index >= 0 ? index < filled : !blank || row <= blank.row;
              return (
                <span
                  key={name}
                  ref={index === last ? activeRef : undefined}
                  className={clsx(
                    "flex h-7 items-center justify-center rounded-lg text-lg",
                    index < 0
                      ? "text-stone-400"
                      : active
                        ? "border-2 border-amber-300 font-bold text-amber-200"
                        : known
                          ? "bg-mantis-500/20 font-bold text-stone-50"
                          : "border-2 border-dashed border-stone-700 text-stone-500",
                  )}
                >
                  {known ? hex(step.after.registers[name]) : index >= 0 ? "?" : ""}
                </span>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** Los valores para elegir en el casillero marcado. */
export function TableChoices({ blank, wrong, choose }: Table) {
  if (!blank) return null;
  return (
    <div className="mt-3" role="group" aria-label={`Valor de ${blank.register}`}>
      <p className="mb-1.5 text-sm font-semibold text-stone-300">
        ¿Cuánto vale {blank.register} después de este paso?
      </p>
      <div className="grid grid-cols-3 gap-2">
        {blank.options.map(value => (
          <button
            key={value}
            type="button"
            disabled={wrong.includes(value)}
            onClick={() => choose(value)}
            className={clsx(
              "h-12 rounded-xl border-2 font-mono text-xl font-bold",
              wrong.includes(value)
                ? "border-red-500/60 bg-red-500/10 text-stone-400 line-through"
                : "border-stone-600 bg-stone-800 text-stone-50 active:bg-stone-700",
            )}
          >
            {hex(value)}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 text-sm leading-snug text-red-200 empty:hidden">
        {wrong.length > 0 && blank.hint}
      </p>
    </div>
  );
}
