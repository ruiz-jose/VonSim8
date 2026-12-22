/**
 * Piezas con las que se dibujan los buses internos de la CPU en reposo: el
 * carril, las uniones y las flechas. Van en coordenadas del diagrama (650x500)
 * y debajo de las animaciones.
 */

const TONES = {
  data: { track: "stroke-mantis-500/20", core: "stroke-mantis-500/60", fill: "fill-mantis-500" },
  address: { track: "stroke-blue-500/20", core: "stroke-blue-500/60", fill: "fill-blue-500" },
} as const;

export type BusTone = keyof typeof TONES;

/** Carril translúcido con el color del bus y una línea fina en el centro. */
export function BusTrack({ d, tone }: { d: string; tone: BusTone }) {
  return (
    <>
      <path
        className={`fill-none stroke-bus ${TONES[tone].track}`}
        strokeLinejoin="round"
        strokeLinecap="round"
        d={d}
      />
      <path
        className={`fill-none stroke-2 ${TONES[tone].core}`}
        strokeLinejoin="round"
        strokeLinecap="round"
        d={d}
      />
    </>
  );
}

/** Punto donde se unen dos buses. */
export function BusNode({ x, y, tone }: { x: number; y: number; tone: BusTone }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={5}
      className={`${TONES[tone].fill} stroke-stone-900`}
      strokeWidth={2}
    />
  );
}

/** Flecha que marca hacia dónde va el dato. (x, y) es la punta. */
export function BusTip({
  x,
  y,
  dir,
  tone,
}: {
  x: number;
  y: number;
  dir: "right" | "left" | "down";
  tone: BusTone;
}) {
  const angle = { right: 0, down: 90, left: 180 }[dir];
  return (
    <path
      d="M 0 0 L -9 -5.5 V 5.5 Z"
      transform={`translate(${x} ${y}) rotate(${angle})`}
      className={TONES[tone].fill}
    />
  );
}
