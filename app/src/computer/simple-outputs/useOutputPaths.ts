import { useMemo } from "react";

import { useSimulation } from "@/computer/simulation";

import { type OutputDevice, outputLayout, outputPaths } from "./layout";

/** Líneas de los buses hacia las salidas simples y el teclado, solo si están conectados. */
export function useOutputPaths() {
  const { devices } = useSimulation();
  return useMemo(() => {
    const connected: OutputDevice[] = [];
    if (devices.trafficLight) connected.push("trafficLight");
    if (devices.sevenSegment) connected.push("sevenSegment");
    if (devices.pixelDisplay) connected.push("pixelDisplay");
    if (devices.keyboard) connected.push("keyboard");
    if (devices.screen) connected.push("screen");
    return connected.map(device => ({
      device,
      ...outputPaths(outputLayout(device, devices)),
    }));
  }, [devices]);
}
