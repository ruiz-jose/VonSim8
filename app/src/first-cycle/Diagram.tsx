import clsx from "clsx";
import { useLayoutEffect, useRef } from "react";

import { type CpuRegisterName, REGISTER_TONES } from "@/computer/cpu/CpuRegister";
import { hex } from "@/trace/progress";

import { playStep } from "./fly";
import { aluCount, FETCH, rows, stateAfter, steps, STEPS_PER_INSTRUCTION } from "./program";
import type { Part } from "./screens";

/** Lugar fijo de cada parte: al aparecer una nueva, las demás no se mueven. */
const LAYOUT: Part[] = ["IP", "MAR", "AL", "IR", "MBR", "ALU"];
const CELLS = 6;

/** La computadora, solo con las partes que ya se presentaron. */
export function Diagram({
  done,
  program,
  parts,
}: {
  /** Pasos hechos. Al avanzar uno, se anima. */
  done: number;
  program: number;
  parts: readonly Part[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(done);
  useLayoutEffect(() => {
    const advanced = done === previous.current + 1;
    previous.current = done;
    if (advanced && ref.current) return playStep(ref.current, steps[done - 1]);
  }, [done]);

  const step = done > 0 ? steps[done - 1] : undefined;
  const { registers } = stateAfter(done);
  const position = ((done - 1) % STEPS_PER_INSTRUCTION) + 1;
  const fetching = position <= FETCH;

  return (
    <div ref={ref} className="relative space-y-2">
      <section aria-label="CPU" className="rounded-2xl border border-stone-700 bg-stone-900 p-2.5">
        <header className="mb-2 flex h-5 items-center justify-between text-sm">
          <h3 className="font-bold text-stone-200">CPU</h3>
          {step && (
            <span className={clsx("font-semibold", fetching ? "text-blue-300" : "text-green-300")}>
              {fetching ? "Búsqueda" : "Ejecución"} · paso {fetching ? position : position - FETCH}{" "}
              de 3
            </span>
          )}
        </header>
        <div className="grid grid-cols-3 gap-2">
          {LAYOUT.map(part =>
            !parts.includes(part) ? (
              <span
                key={part}
                aria-hidden="true"
                className="h-12 rounded-xl border-2 border-dashed border-stone-800"
              />
            ) : part === "ALU" ? (
              <Alu key={part} count={aluCount(step)} />
            ) : (
              <Register
                key={part}
                name={part}
                value={registers[part]}
                changed={step?.action.includes(`${part} ←`) === true}
              />
            ),
          )}
        </div>
      </section>
      <MemoryStrip
        program={program}
        ip={parts.includes("IP") ? registers.IP : null}
        mar={parts.includes("MAR") ? registers.MAR : null}
      />
    </div>
  );
}

function Register({
  name,
  value,
  changed,
}: {
  name: CpuRegisterName;
  value: number;
  changed: boolean;
}) {
  const tone = REGISTER_TONES[name];
  return (
    <div
      data-part={name}
      className={clsx(
        "animate-fade-in flex h-12 overflow-hidden rounded-xl border-2 bg-stone-800 font-mono",
        tone.border,
        changed && "ring ring-amber-300",
      )}
    >
      <span
        className={clsx(
          "flex w-[42%] shrink-0 items-center justify-center text-sm font-bold",
          tone.name,
        )}
      >
        {name}
      </span>
      <span className="flex flex-1 items-center justify-center text-xl font-bold text-stone-50">
        <span data-value>{hex(value)}</span>
      </span>
    </div>
  );
}

function Alu({ count }: { count: string | null }) {
  return (
    <div
      data-part="ALU"
      className={clsx(
        "animate-fade-in flex h-12 flex-col items-center justify-center rounded-xl border-2 border-sky-500 bg-sky-950/60 leading-tight",
        count && "ring ring-amber-300",
      )}
    >
      <span className="text-sm font-bold text-sky-300">ALU</span>
      <span data-value className="whitespace-nowrap font-mono text-sm font-bold text-stone-50">
        {count ?? "·"}
      </span>
    </div>
  );
}

/** Las celdas del programa, con las direcciones que tienen IP y MAR. */
export function MemoryStrip({
  program,
  ip,
  mar,
}: {
  program: number;
  ip: number | null;
  mar: number | null;
}) {
  const { memory } = stateAfter(0);
  const visible = rows.slice(0, program);
  const used = visible.reduce((total, row) => total + row.length, 0);

  return (
    <section
      aria-label="Memoria"
      className="rounded-2xl border border-stone-700 bg-stone-900 px-2.5 pb-2 pt-1.5"
    >
      <h3 className="text-sm font-bold text-stone-200">Memoria</h3>
      <div className="mt-1 grid grid-cols-6 gap-x-1 text-center font-mono">
        {visible.map(row => (
          <span
            key={row.address}
            className="animate-fade-in col-span-2 mx-0.5 truncate border-b-2 border-blue-400 text-[13px] font-bold text-blue-300"
          >
            {row.text}
          </span>
        ))}
        {used < CELLS && (
          <span aria-hidden="true" style={{ gridColumn: `span ${CELLS - used}` }}>
            &nbsp;
          </span>
        )}
        {Array.from({ length: CELLS }, (_, address) => (
          <div key={address} data-part={`cell-${address}`} className="pt-1">
            <span
              className={clsx(
                "flex h-11 items-center justify-center rounded-lg border-2 text-lg font-bold",
                address === mar
                  ? "border-blue-400 bg-blue-500/20 text-stone-50"
                  : address < used
                    ? "border-stone-600 bg-stone-800 text-stone-50"
                    : "border-dashed border-stone-800 text-transparent",
              )}
            >
              <span data-value>{address < used ? hex(memory[address]) : "··"}</span>
            </span>
            <span className="block text-xs leading-5 text-stone-400">{hex(address)}h</span>
            {/* Las dos marcas pueden estar en la misma celda */}
            <span className="flex h-4 justify-center gap-0.5 text-[11px] font-bold leading-4">
              {address === ip && (
                <span className="rounded bg-red-900 px-[3px] text-red-200">IP</span>
              )}
              {address === mar && (
                <span className="rounded bg-blue-900 px-[3px] text-blue-200">MAR</span>
              )}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
