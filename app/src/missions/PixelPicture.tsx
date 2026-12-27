import clsx from "clsx";

import { PIXEL_COLORS } from "@/computer/pixel-display/colors";

import type { MissionPixels } from "./types";

const BITS = [7, 6, 5, 4, 3, 2, 1, 0];
/** Sin color pedido, se dibuja en rojo: el color inicial de la pantalla. */
const DEFAULT_COLOR = 1;

/** Miniatura de la pantalla de píxeles: la figura de la misión o lo que dibujó el alumno. */
export function PixelPicture({
  pixels,
  label,
  className,
}: {
  pixels: MissionPixels;
  label: string;
  className?: string;
}) {
  return (
    <figure className={clsx("shrink-0", className)}>
      <div
        role="img"
        aria-label={`${label}, fila por fila: ${pixels.rows
          .map(row => row.toString(2).padStart(8, "0"))
          .join(", ")}`}
        className="mx-auto grid w-max grid-cols-[repeat(8,8px)] gap-px rounded-md bg-[#0c0a09] p-1"
      >
        {pixels.rows.flatMap((row, i) =>
          BITS.map(bit => {
            const on = ((row >> bit) & 1) === 1;
            const color = (pixels.colors?.[i] ?? pixels.tint ?? DEFAULT_COLOR) & 7;
            return (
              <span
                key={`${i}-${bit}`}
                className="size-2 rounded-[2px]"
                style={{ background: PIXEL_COLORS[on ? color : 0] }}
              />
            );
          }),
        )}
      </div>
      <figcaption className="mt-0.5 text-center text-[11px] text-stone-300">{label}</figcaption>
    </figure>
  );
}
