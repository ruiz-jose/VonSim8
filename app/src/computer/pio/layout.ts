/**
 * Ubicación del PIO, de las llaves, de las luces y de los cables que los unen.
 *
 * Arriba está la memoria (hasta y = 668) y abajo, el Handshake (desde y = 925) y
 * la impresora (desde y = 950). Los buses entran al PIO por la izquierda entre
 * y = 730 y y = 815.
 */
export const PIO_LEFT = 900;
export const PIO_TOP = 680;
export const PIO_WIDTH = 300;
export const PIO_HEIGHT = 238;
export const PIO_RIGHT = PIO_LEFT + PIO_WIDTH;

export const PANEL_LEFT = 1300;
export const PANEL_WIDTH = 420;
export const SWITCHES_TOP = 680;
export const LEDS_TOP = 814;
export const PANEL_HEIGHT = 124;

/** Dónde empieza cada puerto dentro del PIO. */
export const PORT_TOPS = { A: 44, B: 141 };

/** Altura de cada cable: la de los bits de PA y de PB. */
export const PIO_WIRES = {
  switches: PIO_TOP + PORT_TOPS.A + 24,
  leds: PIO_TOP + PORT_TOPS.B + 24,
};

/** Recorrido de cada cable, en el sentido en que viajan los bits. */
export const PIO_PATHS = {
  switches: `M ${PANEL_LEFT} ${PIO_WIRES.switches} H ${PIO_RIGHT}`,
  leds: `M ${PIO_RIGHT} ${PIO_WIRES.leds} H ${PANEL_LEFT}`,
};
