import type { MARRegister } from "@vonsim/simulator/cpu";

import { tagPathSource, tagPathTarget } from "@/computer/shared/bus-values";
import { animated, getSpring } from "@/computer/shared/springs";

import { BusTip, BusTrack } from "./BusTrack";
import { CpuComponentsMask } from "./component-mask";

export type { MARRegister as AddressRegister };

type AddressBusProps = {
  showSP: boolean;
  showri: boolean;
};

/**
 * Given an {@link MARRegister}, returns the shortest path between it
 * and the MAR register.
 * @returns The path as a SVG path.
 * @throws If there is the register isn't valid.
 */
export function generateAddressPath(
  from: MARRegister,
  showpath1?: boolean,
  showpath2?: boolean,
): string {
  // Anotar de qué registro sale la dirección, para mostrarla viajando por el bus.
  // showpath2 es el recorrido que sale del MBR.
  const source = showpath2 && !showpath1 ? "MBR" : from;
  const path = computeAddressPath(from, showpath1, showpath2);
  // Todas estas direcciones terminan en MAR
  return tagPathTarget(tagPathSource(path, source), "cpu.MAR");
}

function computeAddressPath(from: MARRegister, showpath1?: boolean, showpath2?: boolean): string {
  let path = "";
  if (showpath1) {
    path = "M 455 388 H 550 V 349 H 600"; // ri - usando líneas que siguen el bus gris
  }
  if (showpath2) {
    path = "M 590 250 H 550 V 349 H 600"; // mbr - ajustado para conectar con MAR
  }
  switch (from) {
    case "SP":
      return "M 455 309 H 550 V 349 H 600";

    case "IP":
      return "M 460 349 H 600";

    case "ri":
      // Si showpath1 o showpath2 están definidos, usar esa lógica
      // Si no, retornar el path por defecto de ri → MAR que sigue el bus gris estático
      return showpath1 || showpath2 ? path : "M 455 388 H 550 V 349 H 600";

    default:
      throw new Error(`Invalid register ${from}`);
  }
}

/**
 * AddressBus component, to be used inside <CPU />
 */
export function AddressBus({ showSP, showri }: AddressBusProps) {
  const { path, ...style } = getSpring("cpu.internalBus.address");

  const basePath = [
    "M 495 349 H 650", // IP → MAR → bus de direcciones externo
    "M 550 250 V 349", // del bus de datos al MAR
    showSP && "M 495 309 H 550",
    showri && "M 495 388 H 550 V 349",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <svg viewBox="0 0 650 500" className="pointer-events-none absolute inset-0 z-30">
      <CpuComponentsMask id="cpu-address-bus-mask" showSP={showSP} showri={showri} />
      {/* Las líneas no pasan por encima de los registros */}
      <g mask="url(#cpu-address-bus-mask)">
        <BusTrack d={basePath} tone="address" />
        <BusTip x={581} y={349} dir="right" tone="address" />

        {/* Luego los paths animados (azules) para que queden arriba */}
        <animated.path
          d={path}
          className="fill-none stroke-[#3B82F6] stroke-[3px] drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={style}
        />

        {/* Efecto de brillo adicional para el bus de direcciones */}
        <animated.path
          d={path}
          className="fill-none stroke-[#60A5FA] stroke-1 opacity-50"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={style}
        />
      </g>
    </svg>
  );
}
