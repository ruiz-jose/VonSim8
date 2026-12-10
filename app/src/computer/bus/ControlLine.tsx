import { to } from "@react-spring/web";

import { animated, getSpring, SimplePathKey } from "@/computer/shared/springs";

/**
 * Línea de control simple (chip select, interrupciones, etc.). La línea se
 * "enciende" de punta a punta cuando su spring pasa strokeDashoffset de 1 a 0.
 */
export function ControlLine({ d, springs }: { d: string; springs: SimplePathKey }) {
  return (
    <>
      <path className="fill-none stroke-stone-900 stroke-[6px]" strokeLinejoin="round" d={d} />
      <path className="fill-none stroke-red-500/40 stroke-[3px]" strokeLinejoin="round" d={d} />
      <animated.path
        d={d}
        className="fill-none stroke-red-500 stroke-[3px] drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        style={getSpring(springs)}
      />
      {/* Efecto de brillo adicional para las líneas de control */}
      <animated.path
        d={d}
        className="fill-none stroke-red-300 stroke-1 opacity-50"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        style={getSpring(springs)}
      />
    </>
  );
}

/**
 * Pulso que viaja por una línea de control, en la punta de la parte encendida.
 * Se usa en las líneas que salen del Chip select para que se vea a qué
 * componente va la señal de selección. Es un elemento HTML (no SVG) que sigue
 * el mismo trazado con `offset-path`, en las mismas coordenadas del diagrama.
 */
export function ControlLinePulse({ d, springs }: { d: string; springs: SimplePathKey }) {
  const { strokeDashoffset, opacity } = getSpring(springs);

  return (
    <animated.span
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-30 block size-3 rounded-full border-2 border-red-200 bg-red-500 shadow-[0_0_10px_3px_rgba(239,68,68,0.75)]"
      style={{
        offsetPath: `path("${d}")`,
        offsetRotate: "0deg",
        offsetDistance: strokeDashoffset.to(v => `${(1 - v) * 100}%`),
        // Solo mientras la señal viaja: al llegar (0) o apagada (1) no se ve
        opacity: to([strokeDashoffset, opacity], (v, o) => (v > 0.001 && v < 0.999 ? o : 0)),
      }}
    />
  );
}
