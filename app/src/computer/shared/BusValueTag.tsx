import { to } from "@react-spring/web";
import { useAtomValue } from "jotai";
import { useRef } from "react";

import { useSettings } from "@/lib/settings";

import { type BusKey, busValueAtoms } from "./bus-values";
import { animated, getSpring } from "./springs";

const tones = {
  data: { fill: "#14532d", stroke: "#4ade80", text: "#dcfce7" }, // verde, como el bus de datos
  address: { fill: "#1e3a8a", stroke: "#60a5fa", text: "#dbeafe" }, // azul, como el bus de direcciones
} as const;

type Point = { x: number; y: number };

/** Distancia máxima (unidades del SVG) para adivinar el destino por cercanía */
const NEAREST_RADIUS = 45;

/** Centro de un elemento HTML en coordenadas del `<svg>` que contiene `ref`. */
function anchorCenter(svgChild: SVGGraphicsElement, anchor: Element): Point | null {
  const svg = svgChild.ownerSVGElement;
  const ctm = svg?.getScreenCTM();
  if (!svg || !ctm) return null;
  const rect = anchor.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  const point = svg.createSVGPoint();
  point.x = rect.left + rect.width / 2;
  point.y = rect.top + rect.height / 2;
  const local = point.matrixTransform(ctm.inverse());
  return { x: local.x, y: local.y };
}

function findAnchor(name: string): Element | null {
  return document.querySelector(`[data-value-anchor="${CSS.escape(name)}"]`);
}

/** Valor (data-value-anchor) más cercano a la punta del recorrido. */
function nearestAnchor(svgChild: SVGGraphicsElement, end: Point): string | null {
  let best: string | null = null;
  let bestDistance = NEAREST_RADIUS;
  for (const el of document.querySelectorAll("[data-value-anchor]")) {
    const center = anchorCenter(svgChild, el);
    if (!center) continue;
    const distance = Math.hypot(center.x - end.x, center.y - end.y);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = el.getAttribute("data-value-anchor");
    }
  }
  return best;
}

/**
 * Etiqueta con el valor que viaja por un bus. Se dibuja dentro del mismo
 * `<svg>` que el bus y acompaña a la punta de la animación, desde el
 * registro de origen hasta el destino.
 */
export function BusValueTag({ bus }: { bus: BusKey }) {
  const [settings] = useSettings();
  const value = useAtomValue(busValueAtoms[bus]);
  const { path, strokeDashoffset, opacity } = getSpring(bus);
  // Path invisible para medir el recorrido (no se le pasa `d` desde React)
  const measureRef = useRef<SVGPathElement>(null);
  // Destino adivinado por cercanía, para no buscarlo en cada cuadro
  const guessed = useRef<{ path: string; target: string | null } | null>(null);

  if (!settings.showBusValues || !settings.animations || !value) return null;

  const tone = bus.endsWith("address") ? tones.address : tones.data;
  const width = Math.max(30, value.text.length * 8 + 10);
  const height = 18;

  /** Punto donde se muestra el nuevo valor, o null si no hay. */
  const landing = (el: SVGPathElement, d: string, end: Point): Point | null => {
    let target = value.target;
    if (target === undefined) {
      if (guessed.current?.path !== d) {
        guessed.current = { path: d, target: nearestAnchor(el, end) };
      }
      target = guessed.current.target;
    }
    if (!target) return null;
    const anchor = findAnchor(target);
    return anchor ? anchorCenter(el, anchor) : null;
  };

  const transform = to([path, strokeDashoffset], (d, offset) => {
    const el = measureRef.current;
    if (!el || !d) return "translate(-1000 -1000)";
    if (el.getAttribute("d") !== d) el.setAttribute("d", d);
    try {
      const length = el.getTotalLength();
      const progress = Math.min(1, Math.max(0, 1 - offset));
      const end = el.getPointAtLength(length);
      // Tramo final: de la punta del recorrido hasta el valor del destino,
      // para que la etiqueta termine justo donde se va a ver el nuevo valor
      // (sin tapar el nombre del registro).
      const goal = landing(el, d, end);
      const extra = goal ? Math.hypot(goal.x - end.x, goal.y - end.y) : 0;
      const travelled = (length + extra) * progress;
      if (goal && travelled > length && extra > 0) {
        const t = (travelled - length) / extra;
        return `translate(${end.x + (goal.x - end.x) * t} ${end.y + (goal.y - end.y) * t})`;
      }
      const point = el.getPointAtLength(Math.min(travelled, length));
      return `translate(${point.x} ${point.y})`;
    } catch {
      return "translate(-1000 -1000)";
    }
  });

  // Ocultar si el bus ya está mostrando otro recorrido
  const tagOpacity = to([path, opacity], (d, o) => (d === value.path ? o : 0));

  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path ref={measureRef} fill="none" stroke="none" />
      <animated.g transform={transform} opacity={tagOpacity}>
        <rect
          x={-width / 2}
          y={-height / 2}
          width={width}
          height={height}
          rx={5}
          fill={tone.fill}
          stroke={tone.stroke}
          strokeWidth={1.5}
          style={{ filter: `drop-shadow(0 0 4px ${tone.stroke})` }}
        />
        <text
          x={0}
          y={1}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={tone.text}
          className="font-mono"
          fontSize={12}
          fontWeight={700}
        >
          {value.text}
        </text>
      </animated.g>
    </g>
  );
}
