import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { Register } from "@/computer/shared/Register";
import { RegisterDetails } from "@/computer/shared/RegisterDetails";
import { animated, getSpring } from "@/computer/shared/springs";
import { outputLayout } from "@/computer/simple-outputs/layout";
import { useSimulation } from "@/computer/simulation";
import { useChangeHighlight } from "@/hooks/useChangeHighlight";
import { useTranslate } from "@/lib/i18n";

import {
  PIXEL_ROWS,
  pixelColorAtom,
  type PixelRow,
  pixelRowAtoms,
  pixelRowColorAtoms,
} from "./state";

// Colores fijos: la pantalla se ve igual en modo claro y oscuro
const OFF = "#292524";
/** Mezcla de luces: bit 0 rojo, bit 1 verde, bit 2 azul. */
const COLORS = [OFF, "#ef4444", "#22c55e", "#facc15", "#3b82f6", "#d946ef", "#22d3ee", "#fafaf9"];

const colorOf = (value: number) => COLORS[value & 7];

/** Los bits de un byte, de izquierda a derecha. */
const BITS = [7, 6, 5, 4, 3, 2, 1, 0] as const;

const GRID = "grid grid-cols-[34px_30px_repeat(8,28px)] items-center gap-x-0.5";

/**
 * Pantalla de 8×8 píxeles: cada fila es un puerto (70h a 77h) y cada bit, un
 * píxel. El puerto 78h elige el color de las filas que se escriban después.
 */
export function PixelDisplay() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const color = useAtomValue(pixelColorAtom);

  if (!devices.pixelDisplay) return null;

  const { left, top } = outputLayout("pixelDisplay", devices);

  return (
    <div
      className="absolute z-10 h-[400px] w-[340px] rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{ left, top }}
      data-testid="pixel-display"
    >
      <span className="block size-min whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
        {translate("computer.pixel-display.name")}
      </span>

      <div className="px-3 pt-2">
        <div className={clsx(GRID, "pb-1 font-mono text-xs text-stone-400")}>
          <span className="col-span-2 text-right">bit&nbsp;</span>
          {BITS.map(bit => (
            <span key={bit} className="text-center">
              {bit}
            </span>
          ))}
        </div>
        {PIXEL_ROWS.map(row => (
          <Row key={row} row={row} />
        ))}
      </div>

      <div className="mt-6 flex items-center gap-3 px-4">
        <Register
          name="COLOR"
          title={IOAddress.format(0x78)}
          valueAtom={pixelColorAtom}
          springs="pixelDisplay.COLOR"
        />
        <span
          className="size-7 shrink-0 rounded-md border border-stone-500"
          style={{ background: colorOf(color.unsigned) }}
          title="Color de las próximas filas"
          data-testid="pixel-display-color"
        />
        <span className="text-xs leading-tight text-stone-400">bit 0 rojo, 1 verde, 2 azul</span>
      </div>
    </div>
  );
}

function Row({ row }: { row: PixelRow }) {
  const value = useAtomValue(pixelRowAtoms[row]);
  const color = colorOf(useAtomValue(pixelRowColorAtoms[row]).unsigned);
  const changed = useChangeHighlight(value.unsigned);
  const port = IOAddress.format(0x70 + row);
  const registerKey = `pixelDisplay.ROW${row}` as const;
  const name = `FILA ${row}`;

  return (
    <div className={clsx(GRID, "h-7")} data-testid={`pixel-row-${row}`}>
      <Popover>
        <PopoverTrigger asChild>
          <animated.button
            type="button"
            className={clsx(
              "col-span-2 mr-1 flex h-6 items-center justify-between rounded border border-stone-600 pr-0.5 font-mono text-xs",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-mantis-300",
              changed && "ring-2 ring-amber-300",
            )}
            style={getSpring(registerKey)}
            aria-label={`${name}, puerto ${port}: ${value.toString("hex")}${changed ? ", cambió en el último paso" : ""}`}
          >
            <span className="flex h-full items-center rounded-l bg-mantis-700 px-1 font-bold text-white">
              {port}
            </span>
            <span
              data-value-anchor={registerKey}
              className="rounded bg-stone-900 px-1 py-0.5 text-white"
            >
              {value.toString("hex")}
            </span>
          </animated.button>
        </PopoverTrigger>
        <PopoverContent className="w-80 overflow-hidden !rounded-xl" collisionPadding={8}>
          <RegisterDetails name={name} registerKey={registerKey} value={value} port={port} />
        </PopoverContent>
      </Popover>

      {BITS.map(bit => {
        const on = value.bit(bit) && color !== OFF;
        return (
          <span
            key={bit}
            className="size-[26px] rounded-[5px]"
            style={{
              background: on ? color : OFF,
              boxShadow: on ? `0 0 7px ${color}99` : undefined,
              transition: "background 150ms",
            }}
            title={`fila ${row}, bit ${bit}`}
            data-testid={`pixel-${row}-${bit}`}
            data-on={on}
          />
        );
      })}
    </div>
  );
}
