import clsx from "clsx";
import { Fragment, useState } from "react";

import { hex } from "@/computer/cpu/alu-format";
import { MemoryCell, useMemoryCells } from "@/computer/memory/Memory";

import { memoryRows, STEP_COLUMNS } from "./memory-window";

const ALL_ROWS = Array.from({ length: 256 / STEP_COLUMNS }, (_, row) => row);

/** Memoria en filas de 8: las celdas cercanas a la que se accede, o todas. */
export function StepMemory({ focus }: { focus: number | null }) {
  const { cells, ipAddress } = useMemoryCells();
  const [showAll, setShowAll] = useState(false);
  if (cells.length === 0) return null;

  const rows = showAll ? ALL_ROWS : memoryRows(focus ?? ipAddress, ipAddress);

  return (
    <section
      aria-label="Memoria"
      data-testid="memory-component"
      className="rounded-xl border border-stone-700 bg-stone-900 px-2.5 pb-3 pt-1"
    >
      <header className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-stone-200">
          Memoria
          {focus !== null && (
            <span className="ml-2 font-normal text-stone-300">
              MAR apunta a <b className="font-mono text-blue-300">{hex(focus)}h</b>
            </span>
          )}
        </h3>
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll(value => !value)}
          className="min-h-11 px-1 text-sm font-semibold text-mantis-300"
        >
          {showAll ? "Ver menos" : "Ver toda"}
        </button>
      </header>

      <div className="grid grid-cols-[1.75rem_repeat(8,minmax(0,1fr))] items-center gap-x-[3px] gap-y-2 font-mono">
        <span />
        {Array.from({ length: STEP_COLUMNS }, (_, column) => (
          <span key={column} aria-hidden="true" className="text-center text-xs text-stone-400">
            +{column}
          </span>
        ))}
        {rows.map((row, i) => (
          <Fragment key={row}>
            {i > 0 && rows[i - 1] !== row - 1 && (
              <span
                aria-hidden="true"
                className="col-span-9 h-3 text-center leading-3 text-stone-400"
              >
                ⋯
              </span>
            )}
            <span
              className={clsx(
                "text-sm font-semibold",
                Math.floor(ipAddress / STEP_COLUMNS) === row ? "text-red-300" : "text-stone-400",
              )}
            >
              {hex(row * STEP_COLUMNS)}
            </span>
            {cells.slice(row * STEP_COLUMNS, (row + 1) * STEP_COLUMNS).map(cell => {
              const isFocus = cell.address.value === focus;
              return (
                <div
                  key={cell.address.value}
                  className={clsx("relative", isFocus && "z-10")}
                  data-focus={isFocus ? "true" : undefined}
                >
                  <MemoryCell {...cell} columns={STEP_COLUMNS} sizeClassName="h-11 w-full" />
                  {isFocus && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-1.5 z-20 rounded-xl border-[3px] border-blue-400"
                    />
                  )}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
