import clsx from "clsx";
import { atom } from "jotai";

import { Handshake } from "@/computer/handshake/Handshake";
import { Keyboard } from "@/computer/keyboard/Keyboard";
import { Leds } from "@/computer/leds/Leds";
import { ledsAtom } from "@/computer/leds/state";
import { PIO } from "@/computer/pio/PIO";
import { PixelDisplay } from "@/computer/pixel-display/PixelDisplay";
import { pixelDisplayOutputAtom } from "@/computer/pixel-display/state";
import { Printer } from "@/computer/printer/Printer";
import { bufferAtom, paperAtom } from "@/computer/printer/state";
import { Screen } from "@/computer/screen/Screen";
import { screenAtom } from "@/computer/screen/state";
import { SevenSegment } from "@/computer/seven-segment/SevenSegment";
import { sevenSegmentAtom } from "@/computer/seven-segment/state";
import { useSimulation } from "@/computer/simulation";
import { Switches } from "@/computer/switches/Switches";
import { Timer } from "@/computer/timer/Timer";
import { trafficLightAtom } from "@/computer/traffic-light/state";
import { TrafficLight } from "@/computer/traffic-light/TrafficLight";

/** Lo que muestra cada salida, por el data-testid de su dispositivo. */
const outputsAtom = atom(get => ({
  "screen-device": get(screenAtom),
  leds: get(ledsAtom).unsigned,
  "traffic-light": get(trafficLightAtom).unsigned,
  "seven-segment": get(sevenSegmentAtom).unsigned,
  "pixel-display": get(pixelDisplayOutputAtom),
  printer: `${get(paperAtom)}|${get(bufferAtom).length}`,
}));

/** Cambia cada vez que el programa modifica una salida que se ve en StepDevices. */
export const deviceOutputAtom = atom(get => JSON.stringify(get(outputsAtom)));

/** data-testid del dispositivo que cambió entre dos valores de `deviceOutputAtom`. */
export function changedDevice(previous: string, next: string): string | null {
  const before = JSON.parse(previous) as Record<string, unknown>;
  const after = JSON.parse(next) as Record<string, unknown>;
  return Object.keys(after).find(id => before[id] !== after[id]) ?? null;
}

/** ¿El programa usa algún dispositivo que el alumno mira o toca? */
export function useHasDevices(): boolean {
  const { devices } = useSimulation();
  return (
    devices.keyboard ||
    devices.screen ||
    devices.switches ||
    devices.leds ||
    devices.printer ||
    devices.trafficLight ||
    devices.sevenSegment ||
    devices.pixelDisplay
  );
}

// En el diagrama cada dispositivo tiene su posición fija; acá van uno debajo del otro.
const STACKED =
  "space-y-3 empty:hidden [&>div]:!relative [&>div]:!left-0 [&>div]:!top-0 [&>div]:mx-auto";

/** Los dispositivos que el alumno mira o toca: van primero, arriba de la CPU. */
export function StepDevices() {
  return (
    <div
      data-testid="step-devices"
      className={clsx(
        STACKED,
        "[&_[data-testid=keyboard-device]]:!w-full [&_[data-testid=leds]]:!w-full [&_[data-testid=printer]]:!w-full [&_[data-testid=screen-device]]:!w-full [&_[data-testid=switches]]:!w-full",
      )}
    >
      <Printer />
      <Screen />
      <Keyboard />
      <TrafficLight />
      <SevenSegment />
      <PixelDisplay />
      <Switches />
      <Leds />
    </div>
  );
}

/**
 * Los módulos que unen la CPU con los dispositivos, debajo de la memoria. Los
 * que solo tienen sentido conectados a los buses se ven en el diagrama.
 */
export function StepModules({ onShowDiagram }: { onShowDiagram: () => void }) {
  const { devices } = useSimulation();

  const inDiagram = [devices.pic && "PIC", devices.dma && "DMA"].filter(Boolean);

  return (
    <>
      <div
        data-testid="step-modules"
        // Se agrandan porque su letra está pensada para el diagrama
        className={clsx(
          STACKED,
          "[&_[data-testid=handshake]]:[zoom:1.3] [&_[data-testid=pio]]:[zoom:1.15] [&_[data-testid=timer]]:[zoom:1.3]",
        )}
      >
        <Timer />
        <Handshake />
        <PIO />
      </div>
      {inDiagram.length > 0 && (
        <button
          type="button"
          onClick={onShowDiagram}
          className="flex min-h-12 w-full items-center justify-between gap-2 rounded-xl border border-stone-700 bg-stone-900 px-3 py-2 text-left text-sm text-stone-200"
        >
          <span>
            Este programa también usa <b>{inDiagram.join(", ")}</b>
          </span>
          <span className="shrink-0 font-semibold text-mantis-300">Ver diagrama</span>
        </button>
      )}
    </>
  );
}
