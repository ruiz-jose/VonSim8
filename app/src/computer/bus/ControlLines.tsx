import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useRef, useState } from "react";

import { ControlLine, ControlLinePulse } from "@/computer/bus/ControlLine";
import { BusArrow } from "@/computer/bus/DataLines";
import {
  busMasterAtom,
  showReadBusAnimationAtom,
  showWriteBusAnimationAtom,
} from "@/computer/bus/state";
import { dmaPaths, INT2_PATH_WITH_DMA } from "@/computer/dma/layout";
import { animated, getSpring } from "@/computer/shared/springs";
import { keyboardIRQPath, outputLayout } from "@/computer/simple-outputs/layout";
import { useOutputPaths } from "@/computer/simple-outputs/useOutputPaths";
import { useSimulation } from "@/computer/simulation";
import { TIMER_TOP } from "@/computer/timer/layout";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export function ControlLines() {
  const { devices } = useSimulation();
  const outputs = useOutputPaths();
  const showReadAnim = useAtomValue(showReadBusAnimationAtom);
  const showWriteAnim = useAtomValue(showWriteBusAnimationAtom);
  const dma = dmaPaths(!!devices.pic);
  const irqPaths = {
    int0: IRQ_PATHS.int0,
    int1: keyboardIRQPath(devices),
    // Con el DMA debajo del PIC, la línea IRQ2 pasa entre los dos
    int2: devices.dma ? INT2_PATH_WITH_DMA : IRQ_PATHS.int2,
  };

  // Ref para el path SVG del bus RD
  const rdPathRef = useRef<SVGPathElement>(null);
  // Ref para el path animado del bus RD
  const rdAnimatedPathRef = useRef<SVGPathElement>(null);
  // Ref para el path animado del bus WR
  const wrAnimatedPathRef = useRef<SVGPathElement>(null);

  const rdPath = [
    "M 380 420 H 800", // CPU -> Memory (recto)
    devices.pic && "M 780 420 V 805 H 450",
    devices.pio && "M 780 420 V 805 H 900",
    devices.timer && `M 780 420 V 805 H 583 V ${TIMER_TOP}`,
    devices.handshake && "M 780 420 V 1015 H 900",
    devices.dma && dma.rd,
    ...outputs.map(paths => paths.rd),
  ]
    .filter(Boolean)
    .join(" ");

  const wrPath = [
    "M 380 440 H 800", // CPU -> Memory
    devices.pic && "M 790 440 V 815 H 450",
    devices.pio && "M 790 440 V 815 H 900",
    devices.timer && `M 790 440 V 815 H 573 V ${TIMER_TOP}`,
    devices.handshake && "M 790 440 V 1025 H 900",
    devices.dma && dma.wr,
    ...outputs.map(paths => paths.wr),
  ]
    .filter(Boolean)
    .join(" ");

  // Obtener las propiedades de animación de los buses de control
  const {
    path: rdPath_anim,
    strokeDashoffset: rdDashoffset,
    opacity: rdOpacity,
  } = getSpring("bus.rd");
  const {
    path: wrPath_anim,
    strokeDashoffset: wrDashoffset,
    opacity: wrOpacity,
  } = getSpring("bus.wr");

  return (
    <>
      {showReadAnim && <ReadBusAnimation pathRef={rdAnimatedPathRef} />}
      {showWriteAnim && <WriteBusAnimation pathRef={wrAnimatedPathRef} />}
      {/* SVG a z-[5]: líneas que deben quedar detrás de los componentes (z-10) */}
      <svg className="pointer-events-none absolute inset-0 z-[5] size-full overflow-visible">
        {devices.pic && devices.timer && <ControlLine springs="bus.int0" d={IRQ_PATHS.int0} />}
        {devices.pic && devices.keyboard && <ControlLine springs="bus.int1" d={irqPaths.int1} />}
        {/* Chip select del semáforo y del display: bajan por la zona del timer,
            así que van detrás de él para no cruzar CONT y COMP. */}
        {outputs.map(paths => (
          <ControlLine key={paths.device} springs={`bus.${paths.device}`} d={paths.cs} />
        ))}
      </svg>
      <svg className="pointer-events-none absolute inset-0 z-[15] size-full overflow-visible">
        <path
          ref={rdPathRef}
          className="fill-none stroke-stone-900 stroke-[6px]"
          strokeLinejoin="round"
          d={rdPath}
        />
        <path
          className="fill-none stroke-red-500/45 stroke-[4px]"
          strokeLinejoin="round"
          d={rdPath}
        />
        {/* Línea animada del bus RD - usando path dinámico del spring */}
        {showReadAnim && (
          <animated.path
            ref={rdAnimatedPathRef}
            d={rdPath_anim || rdPath}
            className="fill-none stroke-red-500 stroke-[3px] drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            style={{
              strokeDashoffset: rdDashoffset,
              opacity: rdOpacity,
            }}
          />
        )}
        {/* Efecto de brillo adicional para el bus RD */}
        {showReadAnim && (
          <animated.path
            d={rdPath_anim || rdPath}
            className="fill-none stroke-red-300 stroke-1 opacity-50"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            style={{
              strokeDashoffset: rdDashoffset,
              opacity: rdOpacity,
            }}
          />
        )}

        <path
          className="fill-none stroke-stone-900 stroke-[6px]"
          strokeLinejoin="round"
          d={wrPath}
        />
        <path
          className="fill-none stroke-red-500/45 stroke-[4px]"
          strokeLinejoin="round"
          d={wrPath}
        />
        {/* Línea animada del bus WR - usando path dinámico del spring */}
        {showWriteAnim && (
          <animated.path
            ref={wrAnimatedPathRef}
            d={wrPath_anim || wrPath}
            className="fill-none stroke-orange-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(251,146,60,0.6)]"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            style={{
              strokeDashoffset: wrDashoffset,
              opacity: wrOpacity,
            }}
          />
        )}
        {/* Efecto de brillo adicional para el bus WR */}
        {showWriteAnim && (
          <animated.path
            d={wrPath_anim || wrPath}
            className="fill-none stroke-orange-300 stroke-1 opacity-50"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            style={{
              strokeDashoffset: wrDashoffset,
              opacity: wrOpacity,
            }}
          />
        )}

        {/* Flechas: las señales rd y wr salen de la CPU hacia la memoria */}
        <BusArrow x={798} y={420} dir="right" size={5} className="fill-red-400" />
        <BusArrow x={798} y={440} dir="right" size={5} className="fill-red-400" />

        {/* Chip select */}

        {devices.hasIOBus && <ControlLine springs="bus.iom" d="M 380 460 H 675 V 525" />}
        {devices.pic && <ControlLine springs="bus.pic" d={CHIP_SELECT_PATHS.pic} />}
        {devices.timer && <ControlLine springs="bus.timer" d={CHIP_SELECT_PATHS.timer} />}
        {devices.handshake && (
          <ControlLine springs="bus.handshake" d={CHIP_SELECT_PATHS.handshake} />
        )}
        {devices.dma && <ControlLine springs="bus.dma" d={dma.cs} />}

        {/* CPU/DMA: el DMA pide el bus (HOLD) y la CPU se lo cede (HLDA) */}
        {devices.dma && (
          <>
            <ControlLine springs="bus.hold" d={dma.hold} />
            <ControlLine springs="bus.hlda" d={dma.hlda} />
          </>
        )}
        {devices.dma && devices.pic && <ControlLine springs="bus.int3" d={dma.irq} />}

        {/* CPU/PIC */}
        {devices.pic && (
          <>
            <ControlLine springs="bus.intr" d={INTR_PATH} />
            <ControlLine springs="bus.inta" d={INTA_PATH} />
          </>
        )}
        {/* Interrupt lines */}

        {devices.pic && devices.handshake && <ControlLine springs="bus.int2" d={irqPaths.int2} />}

        {devices.pio && <ControlLine springs="bus.pio" d={CHIP_SELECT_PATHS.pio} />}

        {devices.handshake && <ControlLine springs="bus.int0" d="M 900 1015 H 900" />}

        {/* Printer connections */}
        {devices.pio === "printer" && (
          <>
            <ControlLine springs="bus.printer.strobe" d="M 1120 767 H 1225 V 992 H 1300" />
            <ControlLine springs="bus.printer.busy" d="M 1300 1007 H 1210 V 782 H 1120" />
            <ControlLine springs="bus.printer.data" d="M 1120 837 H 1175 V 1062 H 1300" />
          </>
        )}

        {devices.handshake === "printer" && (
          <>
            <ControlLine springs="bus.printer.strobe" d="M 1120 992 H 1300" />
            <ControlLine springs="bus.printer.busy" d="M 1300 1007 H 1120" />
            <ControlLine springs="bus.printer.data" d="M 1120 1062 H 1300" />
          </>
        )}

        {/* PIO to switches and LEDs */}
        {devices.pio && devices.switches && (
          <ControlLine springs="bus.switches->pio" d="M 1300 768 H 1120" />
        )}

        {devices.pio && devices.leds && (
          <ControlLine springs="bus.pio->leds" d="M 1120 848 H 1300" />
        )}
      </svg>
      {/* Señales de interrupción: el pedido del dispositivo al PIC, INTR (PIC → CPU)
          e INTA (CPU → PIC) también llevan un pulso que muestra hacia dónde van */}
      {devices.pic && (
        <>
          <ControlLinePulse springs="bus.intr" d={INTR_PATH} />
          <ControlLinePulse springs="bus.inta" d={INTA_PATH} />
          {devices.timer && <ControlLinePulse springs="bus.int0" d={IRQ_PATHS.int0} />}
          {devices.keyboard && <ControlLinePulse springs="bus.int1" d={irqPaths.int1} />}
          {devices.handshake && <ControlLinePulse springs="bus.int2" d={irqPaths.int2} />}
          {devices.dma && <ControlLinePulse springs="bus.int3" d={dma.irq} />}
        </>
      )}
      {devices.dma && (
        <>
          <ControlLinePulse springs="bus.hold" d={dma.hold} />
          <ControlLinePulse springs="bus.hlda" d={dma.hlda} />
          <ControlLinePulse springs="bus.dma" d={dma.cs} />
        </>
      )}
      {/* Pulso de la señal de selección: viaja del Chip select al módulo elegido */}
      {devices.pic && <ControlLinePulse springs="bus.pic" d={CHIP_SELECT_PATHS.pic} />}
      {devices.timer && <ControlLinePulse springs="bus.timer" d={CHIP_SELECT_PATHS.timer} />}
      {devices.pio && <ControlLinePulse springs="bus.pio" d={CHIP_SELECT_PATHS.pio} />}
      {devices.handshake && (
        <ControlLinePulse springs="bus.handshake" d={CHIP_SELECT_PATHS.handshake} />
      )}
      {outputs.map(paths => (
        <ControlLinePulse key={paths.device} springs={`bus.${paths.device}`} d={paths.cs} />
      ))}
    </>
  );
}

/** Líneas que salen del bloque "Chip select" hacia cada módulo de E/S. */
/**
 * Líneas de pedido de interrupción: de cada dispositivo al borde inferior del
 * PIC, cada una debajo del registro ID de su línea (24h, 25h, 26h en x = 184,
 * 258, 332). La del teclado está en simple-outputs/layout.ts. Si cambia el ancho de las columnas de PIC.tsx, hay que moverlas.
 */
const IRQ_PATHS = {
  int0: "M 475 975 H 184 V 950",
  int2: "M 900 1075 H 332 V 950",
};
/** INTR sube del PIC a la CPU; INTA baja de la CPU al PIC. */
const INTR_PATH = "M 110 700 V 482";
const INTA_PATH = "M 160 482 V 700";

const CHIP_SELECT_PATHS = {
  pic: "M 521 569 V 730 H 450",
  timer: `M 563 569 V ${TIMER_TOP}`,
  pio: "M 612 569 V 730 H 900",
  handshake: "M 710 569 V 950 H 900",
};

/**
 * Legends are not inside the SVG as `<text>` elements because of a bug
 * in Chrome that causes these text to render in another position when
 * zooming in/out. Maybe related to this https://bugs.webkit.org/show_bug.cgi?id=202588
 */
export function ControlLinesLegends() {
  const translate = useTranslate();
  const { devices } = useSimulation();

  return (
    <>
      {/* rd al lado de la unidad de control y justo arriba del bus RD */}
      <ControlLineLegend style={{ left: 385, top: 405 }}>rd</ControlLineLegend>
      {/* wr al lado de la unidad de control y justo arriba del bus WR */}
      <ControlLineLegend style={{ left: 385, top: 425 }}>wr</ControlLineLegend>
      {devices.hasIOBus && (
        <>
          <ControlLineLegend style={{ left: 384, top: 443 }}>io/m</ControlLineLegend>
          <ControlLineLegend style={{ left: 715, top: 538 }}>
            {translate("computer.chip-select.mem")}
          </ControlLineLegend>
        </>
      )}

      {devices.pic && (
        <>
          <ControlLineLegend className="left-[510px] top-[552px]">
            {translate("computer.chip-select.pic")}
          </ControlLineLegend>
        </>
      )}
      {devices.timer && (
        <>
          <ControlLineLegend className="left-[545px] top-[552px]">
            {translate("computer.chip-select.timer")}
          </ControlLineLegend>
        </>
      )}
      {devices.pio && (
        <>
          <ControlLineLegend className="left-[600px] top-[552px]">
            {translate("computer.chip-select.pio")}
          </ControlLineLegend>
        </>
      )}
      {devices.handshake && (
        <>
          <ControlLineLegend className="left-[675px] top-[552px]">
            {translate("computer.chip-select.handshake")}
          </ControlLineLegend>
        </>
      )}

      {devices.trafficLight && (
        <VerticalLegend x={outputLayout("trafficLight", devices).csX}>
          {translate("computer.chip-select.trafficLight")}
        </VerticalLegend>
      )}
      {devices.dma && (
        <VerticalLegend x={700}>{translate("computer.chip-select.dma")}</VerticalLegend>
      )}
      {devices.dma && (
        <>
          <ControlLineLegend className="left-[418px] top-[484px]">hold</ControlLineLegend>
          <ControlLineLegend className="left-[472px] top-[484px]">hlda</ControlLineLegend>
        </>
      )}
      {devices.sevenSegment && (
        <VerticalLegend x={outputLayout("sevenSegment", devices).csX}>
          {translate("computer.chip-select.sevenSegment")}
        </VerticalLegend>
      )}
      {devices.keyboard && (
        <VerticalLegend x={outputLayout("keyboard", devices).csX}>
          {translate("computer.chip-select.keyboard")}
        </VerticalLegend>
      )}
      {devices.screen && (
        <VerticalLegend x={outputLayout("screen", devices).csX}>
          {translate("computer.chip-select.screen")}
        </VerticalLegend>
      )}
      {devices.pixelDisplay && (
        <VerticalLegend x={outputLayout("pixelDisplay", devices).csX}>
          {translate("computer.chip-select.pixelDisplay")}
        </VerticalLegend>
      )}

      {devices.pic && (
        <>
          <ControlLineLegend className="left-[75px] top-[482px]">intr</ControlLineLegend>
          <ControlLineLegend className="left-[125px] top-[482px]">inta</ControlLineLegend>
        </>
      )}

      {devices.printer && (
        <>
          <ControlLineLegend className="left-[1310px] top-[983px]">strobe</ControlLineLegend>
          <ControlLineLegend className="left-[1310px] top-[998px]">busy</ControlLineLegend>
          <ControlLineLegend className="left-[1310px] top-[1053px]">data</ControlLineLegend>
        </>
      )}
    </>
  );
}

/** Rótulo vertical junto a una línea de chip select que baja del bloque "Chip select". */
function VerticalLegend({ x, children }: { x: number; children: React.ReactNode }) {
  return (
    <span
      className="pointer-events-none absolute z-50 block font-mono text-xs font-bold tracking-wider text-stone-400 [writing-mode:vertical-rl]"
      style={{ left: x - 16, top: 574 }}
    >
      {children}
    </span>
  );
}

function ControlLineLegend({
  children,
  style,
  className,
}: {
  children?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}) {
  return (
    <span
      className={`pointer-events-none absolute z-50 block font-mono text-xs font-bold tracking-wider text-stone-400${className ? " " + className : ""}`}
      style={style}
    >
      {children}
    </span>
  );
}

// Animación de texto 'Read' siguiendo exactamente la animación roja del bus de control
type ReadBusAnimationProps = {
  pathRef: React.RefObject<SVGPathElement>;
};
function ReadBusAnimation({ pathRef }: ReadBusAnimationProps) {
  const [visible, setVisible] = useState(true);
  const setShowReadAnim = useSetAtom(showReadBusAnimationAtom);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [settings] = useSettings();
  const busMaster = useAtomValue(busMasterAtom);

  // Animación manual que funciona - simular progreso
  useEffect(() => {
    if (visible && ready) {
      const startTime = Date.now();
      const duration = settings.animations ? 1000 / settings.simulationSpeed : 1; // Misma duración que drawRDControlPath

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min(elapsed / duration, 1);
        setProgress(newProgress);

        if (newProgress < 1) {
          requestAnimationFrame(animate);
        } else {
          // Cuando la animación termina, ocultar el texto
          setVisible(false);
          setTimeout(() => setShowReadAnim(false), 100);
        }
      };

      animate();
    }
  }, [visible, ready, setShowReadAnim, settings.animations, settings.simulationSpeed]);

  useEffect(() => {
    // Esperar a que el path esté disponible con retry
    let attempts = 0;
    const maxAttempts = 50; // 500ms máximo

    const checkPath = () => {
      if (pathRef.current) {
        setReady(true);
        return;
      }

      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(checkPath, 10);
      } else {
        setReady(false);
      }
    };

    checkPath();
  }, [pathRef]);

  // El texto sale de la CPU: si el bus lo maneja el DMA, no se muestra
  if (!visible || !ready || !settings.animations || busMaster === "dma") return null;

  // Calcular coordenadas para llegar hasta la memoria
  // El path va desde CPU (380, 420) hasta Memory (800, 420)
  const startX = 380;
  const endX = 800;
  const y = 420;

  // Interpolar posición basada en el progreso (sin offset adicional para que llegue exactamente a la memoria)
  const x = startX + (endX - startX) * progress;

  return (
    <div
      className="pointer-events-none absolute z-[100] select-none text-xs font-extrabold"
      style={{
        left: x,
        top: y - 32,
        color: "#ef4444",
        textShadow: "0 0 4px #000, 0 0 2px #000",
        background: "rgba(0,0,0,0.2)",
        padding: "2px 8px",
        borderRadius: "6px",
        transition: "left 0.1s linear, top 0.1s linear",
        opacity: visible ? 1 : 0,
      }}
    >
      Read
    </div>
  );
}

// Animación de texto 'Write' siguiendo exactamente la animación naranja del bus de control
type WriteBusAnimationProps = {
  pathRef: React.RefObject<SVGPathElement>;
};
function WriteBusAnimation({ pathRef }: WriteBusAnimationProps) {
  const [visible, setVisible] = useState(true);
  const setShowWriteAnim = useSetAtom(showWriteBusAnimationAtom);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [settings] = useSettings();
  const busMaster = useAtomValue(busMasterAtom);

  // Animación manual que funciona - simular progreso
  useEffect(() => {
    if (visible && ready) {
      const startTime = Date.now();
      const duration = settings.animations ? 1000 / settings.simulationSpeed : 1; // Misma duración que drawWRControlPath

      const animate = () => {
        const elapsed = Date.now() - startTime;
        const newProgress = Math.min(elapsed / duration, 1);
        setProgress(newProgress);

        if (newProgress < 1) {
          requestAnimationFrame(animate);
        } else {
          // Cuando la animación termina, ocultar el texto
          setVisible(false);
          setTimeout(() => setShowWriteAnim(false), 100);
        }
      };

      animate();
    }
  }, [visible, ready, setShowWriteAnim, settings.animations, settings.simulationSpeed]);

  useEffect(() => {
    // Esperar a que el path esté disponible con retry
    let attempts = 0;
    const maxAttempts = 50; // 500ms máximo

    const checkPath = () => {
      if (pathRef.current) {
        setReady(true);
        return;
      }

      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(checkPath, 10);
      } else {
        setReady(false);
      }
    };

    checkPath();
  }, [pathRef]);

  if (!visible || !ready || busMaster === "dma") return null;

  // Calcular coordenadas para llegar hasta la memoria
  // El path va desde CPU (380, 440) hasta Memory (800, 440)
  const startX = 380;
  const endX = 800;
  const y = 440;

  // Interpolar posición basada en el progreso (sin offset adicional para que llegue exactamente a la memoria)
  const x = startX + (endX - startX) * progress;

  return (
    <div
      className="pointer-events-none absolute z-[100] select-none text-xs font-extrabold"
      style={{
        left: x,
        top: y + 12, // Debajo del bus
        color: "#f59e42", // naranja tailwind-400 (igual que la animación)
        textShadow: "0 0 4px #000, 0 0 2px #000",
        background: "rgba(0,0,0,0.2)",
        padding: "2px 8px",
        borderRadius: "6px",
        transition: "left 0.1s linear, top 0.1s linear",
        opacity: visible ? 1 : 0,
      }}
    >
      Write
    </div>
  );
}
