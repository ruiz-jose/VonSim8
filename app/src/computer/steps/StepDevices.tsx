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

/** Cambia cada vez que el programa modifica una salida que se ve en StepDevices. */
export const deviceOutputAtom = atom(get =>
  [
    get(screenAtom),
    get(ledsAtom).unsigned,
    get(trafficLightAtom).unsigned,
    get(sevenSegmentAtom).unsigned,
    get(pixelDisplayOutputAtom),
    get(paperAtom),
    get(bufferAtom).length,
  ].join("|"),
);

/**
 * Dispositivos del programa. Los que se miran o se tocan se muestran acá; los
 * que solo tienen sentido conectados a los buses se ven en el diagrama.
 */
export function StepDevices({ onShowDiagram }: { onShowDiagram: () => void }) {
  const { devices } = useSimulation();

  const inDiagram = [devices.pic && "PIC", devices.dma && "DMA"].filter(Boolean);

  return (
    <>
      <div
        data-testid="step-devices"
        // En el diagrama cada dispositivo tiene su posición fija; acá van uno debajo del otro.
        // El Timer, el Handshake y el PIO se agrandan porque su letra está pensada para el diagrama.
        className="space-y-3 empty:hidden [&>div]:!relative [&>div]:!left-0 [&>div]:!top-0 [&>div]:mx-auto [&_[data-testid=handshake]]:[zoom:1.3] [&_[data-testid=keyboard-device]]:!w-full [&_[data-testid=leds]]:!w-full [&_[data-testid=pio]]:[zoom:1.15] [&_[data-testid=printer]]:!w-full [&_[data-testid=screen-device]]:!w-full [&_[data-testid=switches]]:!w-full [&_[data-testid=timer]]:[zoom:1.3]"
      >
        <Timer />
        <Handshake />
        <Printer />
        <Keyboard />
        <Screen />
        <TrafficLight />
        <SevenSegment />
        <PixelDisplay />
        <Switches />
        <PIO />
        <Leds />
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
