import { PIO_RIGHT } from "@/computer/pio/layout";

/**
 * Ubicación del Handshake, de la impresora y de los tres cables que los unen.
 *
 * Los buses entran al Handshake por la izquierda entre y = 950 y y = 1025, y la
 * línea IRQ2 sale en y = 1075. Arriba de la impresora están las luces del PIO
 * (hasta y = 938) y debajo de los dos, las salidas simples (desde y = 1150, ver
 * simple-outputs/layout.ts).
 */
export const HANDSHAKE_LEFT = 900;
export const HANDSHAKE_TOP = 925;
export const HANDSHAKE_WIDTH = 262;
export const HANDSHAKE_HEIGHT = 212;

export const PRINTER_LEFT = 1300;
export const PRINTER_TOP = 950;
export const PRINTER_WIDTH = 420;
export const PRINTER_HEIGHT = 186;

export const HANDSHAKE_RIGHT = HANDSHAKE_LEFT + HANDSHAKE_WIDTH;

/** Altura de cada cable: `data` a la altura de DATA; los otros, de su bit de STATE. */
export const PRINTER_WIRES = { data: 1003, strobe: 1068, busy: 1089 };

/** Recorrido de cada cable, en el sentido en que viaja la señal. */
export function printerPaths(from: "handshake" | "pio") {
  const { data, strobe, busy } = PRINTER_WIRES;
  if (from === "pio") {
    return {
      data: `M ${PIO_RIGHT} 837 H 1250 V ${data} H ${PRINTER_LEFT}`,
      strobe: `M ${PIO_RIGHT} 767 H 1235 V ${strobe} H ${PRINTER_LEFT}`,
      busy: `M ${PRINTER_LEFT} ${busy} H 1220 V 782 H ${PIO_RIGHT}`,
    };
  }
  return {
    data: `M ${HANDSHAKE_RIGHT} ${data} H ${PRINTER_LEFT}`,
    strobe: `M ${HANDSHAKE_RIGHT} ${strobe} H ${PRINTER_LEFT}`,
    busy: `M ${PRINTER_LEFT} ${busy} H ${HANDSHAKE_RIGHT}`,
  };
}
