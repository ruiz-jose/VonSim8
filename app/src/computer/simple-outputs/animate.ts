import type { Byte } from "@vonsim/common/byte";

import { showReadBusAnimationAtom, showWriteBusAnimationAtom } from "@/computer/bus/state";
import { MBRAtom } from "@/computer/cpu/state";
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
import type { RegisterKey } from "@/computer/shared/springs";
import { store } from "@/lib/jotai";
import { getSettings } from "@/lib/settings";
import { colors } from "@/lib/tailwind";

import { type OutputDevice, outputLayout, outputPaths } from "./layout";

function duration() {
  const settings = getSettings();
  return settings.animations ? 1000 / settings.simulationSpeed : 1;
}

function layoutFor(device: OutputDevice) {
  const { trafficLight, sevenSegment, pixelDisplay, keyboard, pic, pio, handshake } =
    getSettings().devices;
  return outputLayout(device, {
    trafficLight: trafficLight ?? false,
    sevenSegment: sevenSegment ?? false,
    pixelDisplay: pixelDisplay ?? false,
    keyboard,
    pic,
    pio,
    handshake,
  });
}

function drawBus(bus: "address" | "data" | "rd" | "wr", path: string) {
  return anim(
    [
      { key: `bus.${bus}.path`, from: path },
      { key: `bus.${bus}.opacity`, from: 1 },
      { key: `bus.${bus}.strokeDashoffset`, from: 1, to: 0 },
    ],
    { duration: duration(), easing: "easeInOutSine", forceMs: true },
  ).then(() => anim({ key: `bus.${bus}.opacity`, to: 0 }, { duration: 1, easing: "easeInSine" }));
}

// El tramo dentro de la CPU es el mismo que usan la memoria y el PIO
const FROM_MBR = "M 646 249 L 765 249";
const TO_MBR = "L 765 249 L 646 249";

/** OUT: MAR y MBR salen por los buses hacia el registro del dispositivo, junto con wr. */
export async function animateOutputWrite(device: OutputDevice, register: RegisterKey | null) {
  const layout = layoutFor(device);
  const paths = outputPaths(layout);

  store.set(showWriteBusAnimationAtom, true);
  showWriteControlText();
  void activateRegister("cpu.MAR", colors.blue[500]);
  void activateRegister("cpu.MBR", colors.mantis[600]);
  await Promise.all([
    drawBus("address", tagPathTarget(tagPathSource(paths.address, "MAR"), null)),
    drawBus(
      "data",
      tagPathTarget(
        tagPathSource(`${FROM_MBR} V ${layout.data} H ${layout.left}`, "MBR"),
        register,
      ),
    ),
    drawBus("wr", `M 380 440 H 790 V ${layout.wr} H ${layout.left}`),
  ]);
  hideWriteControlText();
  store.set(showWriteBusAnimationAtom, false);
  void deactivateRegister("cpu.MAR");
  void deactivateRegister("cpu.MBR");
}

/** IN: la dirección y rd van al dispositivo... */
export async function animateOutputRead(device: OutputDevice) {
  const layout = layoutFor(device);
  const paths = outputPaths(layout);

  store.set(showReadBusAnimationAtom, true);
  showReadControlText();
  await activateRegister("cpu.MAR", colors.blue[500]);
  await Promise.all([
    drawBus("address", tagPathTarget(tagPathSource(paths.address, "MAR"), null)),
    drawBus("rd", `M 380 420 H 780 V ${layout.rd} H ${layout.left}`),
  ]);
  hideReadControlText();
  store.set(showReadBusAnimationAtom, false);
  await deactivateRegister("cpu.MAR");
}

/** ...y el valor vuelve por el bus de datos hasta el MBR. */
export async function animateOutputReadValue(device: OutputDevice, value: Byte<8>) {
  const layout = layoutFor(device);
  const path = `M ${layout.left} ${layout.data} H 765 ${TO_MBR}`;
  await drawBus("data", tagPathTarget(tagPathSource(path, value), "cpu.MBR"));
  // Como al leer de memoria: el MBR muestra el valor apenas llega y después se resalta
  store.set(MBRAtom, value);
  await activateRegister("cpu.MBR", colors.mantis[600]);
  await deactivateRegister("cpu.MBR");
}
