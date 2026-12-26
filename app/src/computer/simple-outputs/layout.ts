/**
 * Ubicación del semáforo, del display de 7 segmentos, de la pantalla de
 * píxeles, del teclado y de la pantalla de texto en la computadora, y recorrido
 * de sus líneas (bus de direcciones, de datos, rd, wr y chip select).
 *
 * Van en la columna del PIO y el Handshake, debajo del último que esté
 * conectado, uno al lado del otro. Las líneas de cada uno pasan por debajo de
 * los que tiene a la izquierda para no cruzarlos. El teclado y la pantalla de
 * texto son más anchos: cada uno va en su propia fila, debajo de los demás.
 */
export type OutputDevice = "trafficLight" | "sevenSegment" | "pixelDisplay" | "keyboard" | "screen";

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

const screen: Omit<OutputLayout, "left"> = {
  top: TOP,
  cs: 1350,
  address: 1365,
  data: 1380,
  rd: 1395,
  wr: 1405,
  csX: 590,
};

const keyboard: Omit<OutputLayout, "left"> = {
  top: TOP,
  cs: 1155,
  address: 1170,
  data: 1185,
  rd: 1200,
  wr: 1210,
  csX: 542,
};

/** Alto del teclado: con el PIC se dibujan también las teclas. */
export function keyboardHeight(hasPIC: boolean): number {
  return hasPIC ? 360 : 140;
}

/**
 * IRQ1: sale del costado del teclado, debajo de los buses, y entra al PIC desde
 * abajo, justo debajo del ID de esa línea (x = 258, ver IRQ_PATHS en ControlLines).
 */
export function keyboardIRQPath(devices: OutputNeighbours): string {
  const { left, top } = outputLayout("keyboard", devices);
  return `M ${left} ${top + 125} H 880 V 1022 H 258 V 950`;
}

const BASES = { trafficLight, sevenSegment, pixelDisplay, keyboard, screen };

/** Ancho del semáforo y del display, con la separación. */
const COLUMN = 260;

/** Lo conectado que cambia la ubicación (mismos nombres que `useSimulation().devices`). */
export type OutputNeighbours = {
  trafficLight: boolean;
  sevenSegment: boolean;
  pixelDisplay: boolean;
  keyboard: boolean;
  pic: unknown;
  pio: unknown;
  handshake: unknown;
};

/** De izquierda a derecha: semáforo, display y pantalla de píxeles. Debajo, el teclado y la pantalla. */
export function outputLayout(device: OutputDevice, devices: OutputNeighbours): OutputLayout {
  // Primer lugar libre en la columna: debajo del Handshake, del PIO y sus luces (que
  // terminan en y = 938) o arriba de todo
  const top = devices.handshake ? 1150 : devices.pio ? 950 : 700;
  const base = BASES[device];
  const ownRow = device === "keyboard" || device === "screen";
  // Alto de la fila de salidas simples, con la separación
  const rowAbove = devices.pixelDisplay
    ? 420
    : devices.trafficLight || devices.sevenSegment
      ? 315
      : 0;
  const keyboardRow =
    device === "screen" && devices.keyboard ? keyboardHeight(!!devices.pic) + 30 : 0;
  const dy = top - TOP + (ownRow ? rowAbove : 0) + keyboardRow;
  const before = [
    device !== "trafficLight" && !ownRow && devices.trafficLight,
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
