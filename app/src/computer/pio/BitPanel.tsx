import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";

import { PANEL_HEIGHT, PANEL_LEFT, PANEL_WIDTH } from "./layout";

/** Bits de izquierda a derecha, como se escribe el número: el 7 primero. */
const BITS = [7, 6, 5, 4, 3, 2, 1, 0];

/**
 * Marco común de las llaves y las luces: los 8 bits en el orden en que se
 * escribe el número, separados de a 4 (una cifra hexadecimal cada grupo).
 */
export function BitPanel({
  name,
  hint,
  value,
  top,
  testId,
  children,
}: {
  name: string;
  hint: string;
  value: Byte<8>;
  top: number;
  testId: string;
  children: (bit: number, on: boolean) => React.ReactNode;
}) {
  return (
    <div
      className="absolute z-10 rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left: PANEL_LEFT, top, width: PANEL_WIDTH, height: PANEL_HEIGHT }}
      data-testid={testId}
    >
      <div className="flex items-center gap-2 pr-3">
        <span className="block whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-xl leading-6 text-white">
          {name}
        </span>
        <span className="min-w-0 flex-1 text-xs leading-tight text-stone-300">{hint}</span>
        <span className="whitespace-nowrap font-mono text-sm text-stone-300">
          <b className="text-base text-white" data-testid={`${testId}-hex`}>
            {value.toString("hex")}h
          </b>{" "}
          = {value.unsigned}
        </span>
      </div>

      <div className="flex px-3 pt-1">
        {BITS.map(bit => (
          <div key={bit} className={clsx("flex flex-1 justify-center", bit === 3 && "ml-3")}>
            {children(bit, value.bit(bit))}
          </div>
        ))}
      </div>
    </div>
  );
}
