import { to } from "@react-spring/web";
import { useAtomValue } from "jotai";

import { BusArrow } from "@/computer/bus/DataLines";
import { BusTrack } from "@/computer/cpu/BusTrack";
import { sentToLedsAtom } from "@/computer/leds/state";
import { animated, getSpring, type SimplePathKey } from "@/computer/shared/springs";
import { useSimulation } from "@/computer/simulation";
import { lastToggledAtom } from "@/computer/switches/state";
import { useTranslate } from "@/lib/i18n";

import { PANEL_LEFT, PIO_PATHS, PIO_RIGHT, PIO_WIRES } from "./layout";

/** Cables del PIO a las llaves y a las luces. Van en un `<svg>`. */
export function PIOCable() {
  const { devices } = useSimulation();

  return (
    <>
      {devices.switches && (
        <>
          <Wire d={PIO_PATHS.switches} springs="bus.switches->pio" />
          <BusArrow
            x={PIO_RIGHT + 2}
            y={PIO_WIRES.switches}
            dir="left"
            size={5}
            className="fill-mantis-400"
          />
        </>
      )}
      {devices.leds && (
        <>
          <Wire d={PIO_PATHS.leds} springs="bus.pio->leds" />
          <BusArrow
            x={PANEL_LEFT - 2}
            y={PIO_WIRES.leds}
            dir="right"
            size={5}
            className="fill-mantis-400"
          />
        </>
      )}
    </>
  );
}

/** Verde, como el bus de datos: lleva los bits */
function Wire({ d, springs }: { d: string; springs: SimplePathKey }) {
  return (
    <>
      <BusTrack d={d} tone="data" />
      <animated.path
        d={d}
        className="fill-none stroke-mantis-400 stroke-[3px]"
        pathLength={1}
        strokeDasharray={1}
        style={getSpring(springs)}
      />
    </>
  );
}

/** Lo que viaja por cada cable y qué quiere decir. */
export function PIOCableLabels() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const toggled = useAtomValue(lastToggledAtom);
  const sent = useAtomValue(sentToLedsAtom);

  return (
    <>
      {devices.switches && (
        <>
          {toggled && (
            <Traveler d={PIO_PATHS.switches} springs="bus.switches->pio">
              b{toggled.index}={toggled.on ? 1 : 0}
            </Traveler>
          )}
          <WireLabel top={PIO_WIRES.switches + 11}>
            {translate("computer.pio.wires.switches")}
          </WireLabel>
        </>
      )}
      {devices.leds && (
        <>
          {sent && (
            <Traveler d={PIO_PATHS.leds} springs="bus.pio->leds">
              {sent.toString("hex")}h
            </Traveler>
          )}
          <WireLabel top={PIO_WIRES.leds + 11}>{translate("computer.pio.wires.leds")}</WireLabel>
        </>
      )}
    </>
  );
}

function Traveler({
  d,
  springs,
  children,
}: {
  d: string;
  springs: SimplePathKey;
  children: React.ReactNode;
}) {
  const { strokeDashoffset, opacity } = getSpring(springs);
  return (
    <animated.span
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-30 whitespace-nowrap rounded-md border-2 border-mantis-400 bg-mantis-700 px-1.5 py-0.5 font-mono text-sm font-bold leading-none text-white"
      style={{
        offsetPath: `path("${d}")`,
        offsetRotate: "0deg",
        offsetDistance: strokeDashoffset.to(v => `${(1 - v) * 100}%`),
        opacity: to([strokeDashoffset, opacity], (v, o) => (v < 0.999 ? o : 0)),
      }}
    >
      {children}
    </animated.span>
  );
}

function WireLabel({ top, children }: { top: number; children: React.ReactNode }) {
  return (
    <span
      className="pointer-events-none absolute z-20 whitespace-nowrap text-center text-[11px] leading-4 text-stone-300"
      style={{ left: PIO_RIGHT, width: PANEL_LEFT - PIO_RIGHT, top }}
    >
      {children}
    </span>
  );
}
