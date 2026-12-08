import { useMemo } from "react";

import { useSimulation } from "@/computer/simulation";

import { type OutputDevice, outputLayout, outputPaths } from "./layout";

/** Líneas de los buses hacia el semáforo y el display, solo si están conectados. */
export function useOutputPaths() {
  const { devices } = useSimulation();
  return useMemo(() => {
    const connected: OutputDevice[] = [];
    if (devices.trafficLight) connected.push("trafficLight");
    if (devices.sevenSegment) connected.push("sevenSegment");
    return connected.map(device => ({
      device,
      ...outputPaths(outputLayout(device, devices)),
    }));
  }, [devices]);
}
