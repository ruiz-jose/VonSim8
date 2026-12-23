/** Nombre en lenguaje común de cada puerto de E/S de VonSim8. */
export function portName(address: number | null): string {
  if (address === null) return "un dispositivo";
  switch (address) {
    case 0x10:
      return "CONT del timer: cuenta los segundos";
    case 0x11:
      return "COMP del timer: valor con el que interrumpe";
    case 0x20:
      return "EOI del PIC: avisa que terminó la interrupción";
    case 0x21:
      return "IMR del PIC: qué interrupciones están bloqueadas";
    case 0x22:
      return "IRR del PIC: interrupciones pedidas";
    case 0x23:
      return "ISR del PIC: interrupción que se está atendiendo";
    case 0x30:
      return "PA del PIO: las llaves";
    case 0x31:
      return "PB del PIO: las luces (LEDs)";
    case 0x32:
      return "CA del PIO: configura PA (1 = entrada, 0 = salida)";
    case 0x33:
      return "CB del PIO: configura PB (1 = entrada, 0 = salida)";
    case 0x40:
      return "DATO del Handshake: carácter para la impresora";
    case 0x41:
      return "ESTADO del Handshake: impresora ocupada o lista";
    case 0x50:
      return "el semáforo";
    case 0x51:
      return "el display de 7 segmentos";
    case 0x52:
      return "la pantalla: recibe un carácter por vez";
    case 0x53:
      return "el teclado: espera una tecla y entrega su código ASCII";
    case 0x78:
      return "el color de la pantalla de píxeles";
  }
  if (address >= 0x24 && address <= 0x2b)
    return `INT${address - 0x24} del PIC: número de interrupción de esa línea`;
  if (address >= 0x70 && address <= 0x77)
    return `la fila ${address - 0x70} de la pantalla de píxeles`;
  return "un puerto sin dispositivo";
}

const LIGHTS = ["rojo", "amarillo", "verde"];
const PIXEL_COLORS = [
  "apagado",
  "rojo",
  "verde",
  "amarillo",
  "azul",
  "violeta",
  "celeste",
  "blanco",
];
const SEGMENTS = ["a", "b", "c", "d", "e", "f", "g"];

/** Qué se ve en el dispositivo después de escribir `value` (solo salidas visibles). */
export function outputEffect(address: number | null, value: number): string | null {
  const on = (names: string[]) => names.filter((_, bit) => value & (1 << bit));
  if (address === 0x50) {
    const lit = on(LIGHTS);
    return lit.length ? `Se enciende: ${lit.join(" y ")}.` : "Se apagan las tres luces.";
  }
  if (address === 0x51) {
    const lit = on(SEGMENTS);
    const dot = value & 0x80 ? " y el punto" : "";
    return lit.length || dot
      ? `Segmentos encendidos: ${lit.join(", ") || "ninguno"}${dot}.`
      : "El display queda apagado.";
  }
  if (address === 0x52) {
    if (value === 8) return "Borra el último carácter de la pantalla.";
    if (value === 10) return "La pantalla baja al renglón siguiente.";
    if (value === 12) return "La pantalla queda vacía.";
    if (value < 0x20) return null;
    return `En la pantalla aparece: ${value === 0x20 ? "un espacio" : String.fromCharCode(value)}`;
  }
  if (address !== null && address >= 0x70 && address <= 0x77) {
    const pixels = [7, 6, 5, 4, 3, 2, 1, 0].map(bit => (value & (1 << bit) ? "■" : "□")).join("");
    return `La fila ${address - 0x70} queda así: ${pixels}`;
  }
  if (address === 0x78) {
    return `Las filas que se escriban después se pintan de este color: ${PIXEL_COLORS[value & 7]}.`;
  }
  if (address === 0x31) {
    const lit = [0, 1, 2, 3, 4, 5, 6, 7].filter(bit => value & (1 << bit));
    return lit.length
      ? `Se encienden los LEDs ${lit.join(", ")} (si PB está configurado como salida).`
      : "Se apagan todos los LEDs.";
  }
  return null;
}
