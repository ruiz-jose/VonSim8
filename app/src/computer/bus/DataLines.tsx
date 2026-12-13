import { ControlLine, ControlLinePulse } from "@/computer/bus/ControlLine";
import { dmaPaths } from "@/computer/dma/layout";
import { animated, getSpring } from "@/computer/shared/springs";
import { useOutputPaths } from "@/computer/simple-outputs/useOutputPaths";
import { useSimulation } from "@/computer/simulation";

export function DataLines() {
  const { devices } = useSimulation();
  const outputs = useOutputPaths();

  const memPath = "M 750 545 H 800";
  const dma = dmaPaths(!!devices.pic);

  const addressPath = [
    "M 645 349 H 800", // Comienza desde el borde derecho del registro MAR
    devices.pic && "M 725 349 V 770 H 450",
    devices.pio && "M 725 349 V 770 H 900",
    devices.timer && "M 725 349 V 770 H 618 V 875",
    devices.handshake && "M 725 349 V 980 H 900",
    devices.dma && dma.address,
    ...outputs.map(paths => paths.address),
  ]
    .filter(Boolean)
    .join(" ");

  const dataPath = [
    "M 645 250 H 645 V 249 H 800", // Path para escritura: desde parte inferior MBR -> baja más -> sale horizontalmente -> memoria

    devices.pic && "M 765 249 V 790 H 450",
    devices.pio && "M 765 249 V 790 H 900",
    devices.timer && "M 765 249 V 790 H 598 V 875",
    devices.handshake && "M 765 249 V 1000 H 900",
    devices.dma && dma.data,
    ...outputs.map(paths => paths.data),
  ]
    .filter(Boolean)
    .join(" ");

  // Obtener las propiedades de animación del bus de datos (similar al bus interno)
  const { path, strokeDashoffset, opacity } = getSpring("bus.data");

  // Obtener las propiedades de animación del bus de direcciones (igual que el bus interno)
  const {
    path: addressAnimPath,
    strokeDashoffset: addressStrokeDashoffset,
    opacity: addressOpacity,
  } = getSpring("bus.address");

  return (
    <>
      <svg className="pointer-events-none absolute inset-0 z-[25] size-full">
        {/* Data lines */}
        <path
          className="fill-none stroke-stone-700 stroke-bus"
          strokeLinejoin="round"
          d={dataPath}
        />
        {/* Color del bus de datos (verde), con flechas: el dato va y viene */}
        <path
          className="fill-none stroke-mantis-500/45 stroke-[3px]"
          strokeLinejoin="round"
          d={dataPath}
        />
        <BusArrow x={798} y={249} dir="right" className="fill-mantis-400" />
        <BusArrow x={652} y={249} dir="left" className="fill-mantis-400" />

        {/* Línea animada del bus de datos - usando path dinámico del spring */}
        <animated.path
          d={path}
          className="fill-none stroke-mantis-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={{
            strokeDashoffset,
            opacity,
          }}
        />
        {/* Efecto de brillo adicional para el bus de datos */}
        <animated.path
          d={path}
          className="fill-none stroke-mantis-300 stroke-1 opacity-50"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={{
            strokeDashoffset,
            opacity,
          }}
        />

        {/* Address lines */}
        <path
          className="fill-none stroke-stone-700 stroke-bus"
          strokeLinejoin="round"
          d={addressPath}
        />
        {/* Color del bus de direcciones (azul), con flecha: la dirección sale de la CPU */}
        <path
          className="fill-none stroke-blue-500/50 stroke-[3px]"
          strokeLinejoin="round"
          d={addressPath}
        />
        <BusArrow x={798} y={349} dir="right" className="fill-blue-400" />
        {/* Línea animada del bus de direcciones - usando path dinámico del spring */}
        <animated.path
          d={addressAnimPath}
          className="fill-none stroke-blue-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(59,130,246,0.6)]"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={{
            strokeDashoffset: addressStrokeDashoffset,
            opacity: addressOpacity,
          }}
        />
        {/* Efecto de brillo adicional para el bus de direcciones */}
        <animated.path
          d={addressAnimPath}
          className="fill-none stroke-blue-300 stroke-1 opacity-50"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={{
            strokeDashoffset: addressStrokeDashoffset,
            opacity: addressOpacity,
          }}
        />

        {/* Chip select → memoria: arriba de los otros buses (z-25), se enciende
          cuando el acceso es a memoria */}
        {devices.hasIOBus && <ControlLine springs="bus.mem" d={memPath} />}
      </svg>
      {devices.hasIOBus && <ControlLinePulse springs="bus.mem" d={memPath} />}
    </>
  );
}

/** Punta de flecha que indica el sentido en que viaja la información por un bus. */
export function BusArrow({
  x,
  y,
  dir,
  size = 7,
  className,
}: {
  x: number;
  y: number;
  dir: "left" | "right";
  size?: number;
  className?: string;
}) {
  const back = dir === "right" ? x - size * 1.4 : x + size * 1.4;
  return (
    <polygon
      points={`${x},${y} ${back},${y - size} ${back},${y + size}`}
      className={className}
      strokeLinejoin="round"
    />
  );
}

/** Nombre de cada bus del sistema, entre la CPU y la memoria. */
export function SystemBusLabels() {
  return (
    <>
      <span
        className="pointer-events-none absolute z-50 block text-[10px] font-bold text-mantis-400"
        style={{ left: 662, top: 230 }}
      >
        datos
      </span>
      <span
        className="pointer-events-none absolute z-50 block text-[10px] font-bold text-blue-400"
        style={{ left: 662, top: 330 }}
      >
        direcciones
      </span>
      <span
        className="pointer-events-none absolute z-50 block text-[10px] font-bold text-red-400"
        style={{ left: 662, top: 400 }}
      >
        control
      </span>
    </>
  );
}
