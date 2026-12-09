/**
 * Ubicación del semáforo y del display de 7 segmentos en la computadora, y
 * recorrido de sus líneas (bus de direcciones, de datos, rd, wr y chip select).
 *
 * Van en la columna del PIO y el Handshake, debajo del último que esté
 * conectado. Las líneas del display pasan por debajo del semáforo para no
 * cruzarlo.
 */
export type OutputDevice = "trafficLight" | "sevenSegment";

export type OutputLayout = {
  left: number;
  top: number;
  /** Alturas (y) a las que entran las líneas por el borde izquierdo */
  cs: number;
  address: number;
  data: number;
  rd: number;
  wr: number;
  /** x de la línea de chip select al salir del bloque "Chip select" */
  csX: number;
};

export const LEFT = 900;
const TOP = 1110;

const trafficLight: Omit<OutputLayout, "left"> = {
  top: TOP,
  cs: 1135,
  address: 1150,
  data: 1165,
  rd: 1180,
  wr: 1190,
  csX: 640,
};

const sevenSegment: Omit<OutputLayout, "left"> = {
  top: TOP,
  cs: 1330,
  address: 1345,
  data: 1360,
  rd: 1375,
  wr: 1385,
  csX: 660,
};

/** Lo conectado que cambia la ubicación (mismos nombres que `useSimulation().devices`). */
export type OutputNeighbours = {
  trafficLight: boolean;
  pio: unknown;
  handshake: unknown;
};

/** Si también está el semáforo, el display va a su derecha. */
export function outputLayout(device: OutputDevice, devices: OutputNeighbours): OutputLayout {
  // Primer lugar libre en la columna: debajo del Handshake, del PIO o arriba de todo
  const top = devices.handshake ? TOP : devices.pio ? 925 : 700;
  const base = device === "trafficLight" ? trafficLight : sevenSegment;
  const dy = top - TOP;
  const left = device === "sevenSegment" && devices.trafficLight ? 1160 : LEFT;
  return {
    left,
    top: base.top + dy,
    cs: base.cs + dy,
    address: base.address + dy,
    data: base.data + dy,
    rd: base.rd + dy,
    wr: base.wr + dy,
    csX: base.csX,
  };
}

/** Recorridos estáticos (mismo trazado que usan las animaciones). */
export function outputPaths(layout: OutputLayout) {
  const { left: x } = layout;
  return {
    address: `M 725 349 V ${layout.address} H ${x}`,
    data: `M 765 249 V ${layout.data} H ${x}`,
    rd: `M 780 420 V ${layout.rd} H ${x}`,
    wr: `M 790 440 V ${layout.wr} H ${x}`,
    cs: `M ${layout.csX} 569 V ${layout.cs} H ${x}`,
  };
}
