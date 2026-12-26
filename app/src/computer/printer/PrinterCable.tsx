import { to } from "@react-spring/web";
import { displayCharacter } from "@vonsim/common/ascii";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { ControlLine, ControlLinePulse } from "@/computer/bus/ControlLine";
import { BusArrow } from "@/computer/bus/DataLines";
import { BusTrack } from "@/computer/cpu/BusTrack";
import {
  HANDSHAKE_RIGHT,
  PRINTER_LEFT,
  PRINTER_WIRES,
  printerPaths,
} from "@/computer/handshake/layout";
import { animated, getSpring } from "@/computer/shared/springs";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { printerBusyAtom, sentCharAtom } from "./state";

/** Cables entre la impresora y el módulo al que está conectada. Van en un `<svg>`. */
export function PrinterCable() {
  const { devices } = useSimulation();
  if (!devices.printer) return null;

  const paths = printerPaths(devices.pio === "printer" ? "pio" : "handshake");
  const arrow = "fill-red-400";

  return (
    <>
      {/* Verde, como el bus de datos: lleva el carácter */}
      <BusTrack d={paths.data} tone="data" />
      <animated.path
        d={paths.data}
        className="fill-none stroke-mantis-400 stroke-[3px]"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        style={getSpring("bus.printer.data")}
      />
      <ControlLine springs="bus.printer.strobe" d={paths.strobe} />
      <ControlLine springs="bus.printer.busy" d={paths.busy} />
      <BusArrow
        x={PRINTER_LEFT - 2}
        y={PRINTER_WIRES.data}
        dir="right"
        size={5}
        className="fill-mantis-400"
      />
      <BusArrow
        x={PRINTER_LEFT - 2}
        y={PRINTER_WIRES.strobe}
        dir="right"
        size={5}
        className={arrow}
      />
      {devices.handshake === "printer" && (
        <BusArrow
          x={HANDSHAKE_RIGHT + 2}
          y={PRINTER_WIRES.busy}
          dir="left"
          size={5}
          className={arrow}
        />
      )}
    </>
  );
}

/** Lo que viaja por los cables (el carácter y los pulsos) y qué quiere decir cada uno. */
export function PrinterCableLabels() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const busy = useAtomValue(printerBusyAtom);
  const sent = useAtomValue(sentCharAtom);
  if (!devices.printer) return null;

  const paths = printerPaths(devices.pio === "printer" ? "pio" : "handshake");
  const { strokeDashoffset, opacity } = getSpring("bus.printer.data");

  return (
    <>
      <ControlLinePulse springs="bus.printer.strobe" d={paths.strobe} />
      <ControlLinePulse springs="bus.printer.busy" d={paths.busy} />
      {sent !== null && (
        <animated.span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-30 rounded-md border-2 border-mantis-400 bg-mantis-700 px-1.5 py-0.5 font-mono text-base font-bold leading-none text-white"
          style={{
            offsetPath: `path("${paths.data}")`,
            offsetRotate: "0deg",
            offsetDistance: strokeDashoffset.to(v => `${(1 - v) * 100}%`),
            opacity: to([strokeDashoffset, opacity], (v, o) => (v < 0.999 ? o : 0)),
          }}
        >
          {displayCharacter(sent)}
        </animated.span>
      )}

      <WireLabel top={PRINTER_WIRES.data - 28} name="data">
        {translate("computer.printer.wires.data")}
      </WireLabel>
      <WireLabel top={PRINTER_WIRES.strobe - 22} name="strobe">
        {translate("computer.printer.wires.strobe")}
      </WireLabel>
      <WireLabel top={PRINTER_WIRES.busy + 6} name="busy" warn={busy}>
        {translate(`computer.printer.wires.${busy ? "busy-on" : "busy-off"}`)}
      </WireLabel>
    </>
  );
}

function WireLabel({
  top,
  name,
  warn = false,
  children,
}: {
  top: number;
  name: string;
  warn?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      className={clsx(
        "pointer-events-none absolute z-20 whitespace-nowrap text-center text-[11px] leading-4",
        warn ? "font-semibold text-amber-300" : "text-stone-300",
      )}
      style={{ left: HANDSHAKE_RIGHT, width: PRINTER_LEFT - HANDSHAKE_RIGHT, top }}
    >
      <b className="font-mono">{name}</b> {children}
    </span>
  );
}
