/**
 * @fileoverview
 * Transferencias por el bus del sistema entre la CPU y los módulos de E/S
 * (PIO, PIC, Timer, Handshake y DMA).
 *
 * Se anima igual que un acceso a memoria: en una escritura (OUT) la
 * dirección (MAR), el dato (MBR) y la señal WR salen juntos, y el valor
 * viaja por el bus de datos hasta apoyarse sobre el número del registro
 * destino. En una lectura (IN) primero salen la dirección y RD, y después el
 * valor vuelve por el bus de datos hasta el MBR.
 */

import type { Byte } from "@vonsim/common/byte";

import { showReadBusAnimationAtom, showWriteBusAnimationAtom } from "@/computer/bus/state";
import { MBRAtom } from "@/computer/cpu/state";
import { dmaPaths } from "@/computer/dma/layout";
import {
  activateRegister,
  anim,
  deactivateRegister,
  hideReadControlText,
  hideWriteControlText,
  showReadControlText,
  showWriteControlText,
} from "@/computer/shared/animate";
import { tagPathSource, tagPathTarget } from "@/computer/shared/bus-values";
import { TIMER_TOP } from "@/computer/timer/layout";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";
import { colors } from "@/lib/tailwind";

export type IOTransferChip = "pic" | "pio" | "timer" | "handshake" | "dma";

/** Ramal de cada bus hacia el módulo (coinciden con DataLines.tsx y ControlLines.tsx). */
const BRANCHES: Record<
  Exclude<IOTransferChip, "dma">,
  { address: string; data: string; rd: string; wr: string }
> = {
  pic: {
    address: "M 725 349 V 770 H 450",
    data: "V 790 H 450",
    rd: "M 380 420 H 780 V 805 H 450",
    wr: "M 380 440 H 790 V 815 H 450",
  },
  pio: {
    address: "M 725 349 V 770 H 900",
    data: "V 790 H 900",
    rd: "M 380 420 H 780 V 805 H 900",
    wr: "M 380 440 H 790 V 815 H 900",
  },
  timer: {
    address: `M 725 349 V 770 H 618 V ${TIMER_TOP}`,
    data: `V 790 H 598 V ${TIMER_TOP}`,
    rd: `M 380 420 H 780 V 805 H 583 V ${TIMER_TOP}`,
    wr: `M 380 440 H 790 V 815 H 573 V ${TIMER_TOP}`,
  },
  handshake: {
    address: "M 725 349 V 980 H 900",
    data: "V 1000 H 900",
    rd: "M 380 420 H 780 V 1015 H 900",
    wr: "M 380 440 H 790 V 1025 H 900",
  },
};

/** Ramal de un módulo. El del DMA depende de si está el PIC (ver dma/layout.ts). */
function branchOf(chip: IOTransferChip) {
  if (chip !== "dma") return BRANCHES[chip];
  const paths = dmaPaths(getSettings().devices.pic);
  // Mismo formato que los demás: la dirección y rd/wr desde la CPU, el dato
  // como continuación del tramo que sale del MBR
  return {
    address: paths.address,
    data: paths.data.replace(/^M 765 249 /, ""),
    rd: paths.rd.replace(/^M 780 420/, "M 380 420 H 780"),
    wr: paths.wr.replace(/^M 790 440/, "M 380 440 H 790"),
  };
}

// Tramo dentro de la CPU: el mismo que usan la memoria y el PIO
const FROM_MBR = "M 646 249 L 765 249";
const TO_MBR = "L 765 249 L 646 249";

/** Invierte un ramal hecho solo de tramos H/V: "V 790 H 450" desde (765, 249). */
function reverseBranch(branch: string): string {
  const moves = branch.match(/[HV] -?\d+(\.\d+)?/g) ?? [];
  let x = 765;
  let y = 249;
  const points: [number, number][] = [[x, y]];
  for (const move of moves) {
    const [cmd, value] = move.split(" ");
    if (cmd === "H") x = Number(value);
    else y = Number(value);
    points.push([x, y]);
  }
  const [start, ...rest] = points.reverse();
  return `M ${start[0]} ${start[1]} ${rest.map(([px, py]) => `L ${px} ${py}`).join(" ")}`;
}

export function duration() {
  const settings = getSettings();
  return settings.animations ? 1000 / settings.simulationSpeed : 1;
}

export function drawBus(bus: "address" | "data" | "rd" | "wr", path: string) {
  return anim(
    [
      { key: `bus.${bus}.path`, from: path },
      { key: `bus.${bus}.opacity`, from: 1 },
      { key: `bus.${bus}.strokeDashoffset`, from: 1, to: 0 },
    ],
    { duration: duration(), easing: "easeInOutSine", forceMs: true },
  ).then(() => anim({ key: `bus.${bus}.opacity`, to: 0 }, { duration: 1, easing: "easeInSine" }));
}

/**
 * OUT: la dirección, el dato y WR viajan juntos hacia el módulo. El valor
 * del MBR termina sobre el número del registro destino (por ejemplo
 * "timer.COMP"); si el registro no se muestra (EOI), queda en la punta del bus.
 */
export async function animateIOWrite(chip: IOTransferChip, register: string) {
  const branch = branchOf(chip);
  const target = `${chip}.${register}`;
  const hasAnchor = () =>
    document.querySelector(`[data-value-anchor="${CSS.escape(target)}"]`) ? target : null;

  store.set(showWriteBusAnimationAtom, true);
  showWriteControlText();
  // Igual que al escribir en memoria: todo sale a la vez y, al llegar, el
  // registro se actualiza enseguida (sin esperar a que se apaguen MAR y MBR)
  void activateRegister("cpu.MAR", colors.blue[500]);
  void activateRegister("cpu.MBR", colors.mantis[600]);
  await Promise.all([
    drawBus("address", tagPathTarget(tagPathSource(branch.address, "MAR"), null)),
    drawBus("data", tagPathTarget(tagPathSource(`${FROM_MBR} ${branch.data}`, "MBR"), hasAnchor)),
    drawBus("wr", branch.wr),
  ]);
  hideWriteControlText();
  store.set(showWriteBusAnimationAtom, false);
  void deactivateRegister("cpu.MAR");
  void deactivateRegister("cpu.MBR");
}

/** IN: la dirección y RD van al módulo... */
export async function animateIORead(chip: IOTransferChip) {
  const branch = branchOf(chip);

  store.set(showReadBusAnimationAtom, true);
  showReadControlText();
  void activateRegister("cpu.MAR", colors.blue[500]);
  await Promise.all([
    drawBus("address", tagPathTarget(tagPathSource(branch.address, "MAR"), null)),
    drawBus("rd", branch.rd),
  ]);
  hideReadControlText();
  store.set(showReadBusAnimationAtom, false);
  void deactivateRegister("cpu.MAR");
}

/** ...y el valor vuelve por el bus de datos hasta apoyarse sobre el MBR. */
export async function animateIOReadValue(chip: IOTransferChip, value: Byte<8>) {
  const path = `${reverseBranch(branchOf(chip).data)} ${TO_MBR}`;
  await drawBus("data", tagPathTarget(tagPathSource(path, value), "cpu.MBR"));
  // Como al leer de memoria: el MBR muestra el valor apenas llega y después se resalta
  store.set(MBRAtom, value);
  await activateRegister("cpu.MBR", colors.mantis[600]);
  await deactivateRegister("cpu.MBR");
}
