/**
 * Ubicación del semáforo, del display de 7 segmentos y de la pantalla de
 * píxeles en la computadora, y recorrido de sus líneas (bus de direcciones, de datos, rd, wr y chip select).
 *
 * Van en la columna del PIO y el Handshake, debajo del último que esté
 * conectado, uno al lado del otro. Las líneas de cada uno pasan por debajo de
 * los que tiene a la izquierda para no cruzarlos.
 */
export type OutputDevice = "trafficLight" | "sevenSegment" | "pixelDisplay";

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

const pixelDisplay: Omit<OutputLayout, "left"> = {
  top: TOP,
  cs: 1430,
  address: 1445,
  data: 1460,
  rd: 1475,
  wr: 1485,
  csX: 680,
};

const BASES = { trafficLight, sevenSegment, pixelDisplay };

/** Ancho del semáforo y del display, con la separación. */
const COLUMN = 260;

/** Lo conectado que cambia la ubicación (mismos nombres que `useSimulation().devices`). */
export type OutputNeighbours = {
  trafficLight: boolean;
  sevenSegment: boolean;
  pio: unknown;
  handshake: unknown;
};

/** De izquierda a derecha: semáforo, display y pantalla de píxeles. */
export function outputLayout(device: OutputDevice, devices: OutputNeighbours): OutputLayout {
  // Primer lugar libre en la columna: debajo del Handshake, del PIO o arriba de todo
  const top = devices.handshake ? TOP : devices.pio ? 925 : 700;
  const base = BASES[device];
  const dy = top - TOP;
  const before = [
    device !== "trafficLight" && devices.trafficLight,
    device === "pixelDisplay" && devices.sevenSegment,
  ].filter(Boolean).length;
  const left = LEFT + COLUMN * before;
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
