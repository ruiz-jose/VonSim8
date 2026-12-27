import { atom } from "jotai";

/**
 * La computadora muestra CPU, buses y memoria. El PIC (con Timer y reloj) y
 * los dispositivos de E/S aparecen únicamente cuando el programa que se
 * ejecuta los necesita.
 *
 * Lo que necesita el programa se calcula al iniciar cada ejecución
 * (ver `startRun` en simulation.ts), igual que el registro SP.
 */

/** El programa cargado usa interrupciones (INT/CLI/STI/IRET o el PIC): se muestra el flag I. */
export const programUsesInterruptsAtom = atom(false);

export type ProgramNeeds = {
  pic: boolean;
  /** Timer y reloj (van conectados al PIC). */
  timer: boolean;
  keyboard: boolean;
  screen: boolean;
  switchesAndLeds: boolean;
  printer: boolean;
  trafficLight: boolean;
  sevenSegment: boolean;
  pixelDisplay: boolean;
  dma: boolean;
};

/** Puertos de las salidas simples (sin PIO ni configuración previa). */
export const TRAFFIC_LIGHT_PORT = 0x50;
export const SEVEN_SEGMENT_PORT = 0x51;
/** Puerto de la pantalla de texto: recibe un carácter por vez. */
export const SCREEN_PORT = 0x52;
/** Puerto del teclado: entrega el código ASCII de la tecla apretada. */
export const KEYBOARD_PORT = 0x53;
/** Puertos de la pantalla de píxeles: una fila en cada uno y, en el último, el color. */
export const PIXEL_DISPLAY_FIRST_PORT = 0x70;
export const PIXEL_DISPLAY_LAST_PORT = 0x78;
/** Puertos del DMA: ORIG, DEST, CONT y CTRL. */
export const DMA_FIRST_PORT = 0x60;
export const DMA_LAST_PORT = 0x63;

type IOInstruction = { instruction: string };

/** Puerto fijo de una instrucción IN/OUT ya ensamblada (también con constantes EQU). */
function fixedPort(instruction: IOInstruction): number | null {
  if (instruction.instruction !== "IN" && instruction.instruction !== "OUT") return null;
  try {
    const operation = (instruction as { operation?: { port: string; address?: unknown } })
      .operation;
    if (operation?.port !== "fixed") return null;
    return Number(operation.address);
  } catch {
    return null;
  }
}

/**
 * Puertos que usa el programa. Con `OUT DL, AL` el puerto se conoce recién al
 * ejecutar: se toman los números que el programa carga en DL (`MOV DL, 70h`).
 */
function usedPorts(instructions: readonly IOInstruction[]): number[] {
  const fixed = instructions.map(fixedPort).filter(port => port !== null);
  const usesDL = instructions.some(
    i =>
      (i.instruction === "IN" || i.instruction === "OUT") &&
      (i as { operation?: { port: string } }).operation?.port === "variable",
  );
  return usesDL ? [...fixed, ...valuesLoadedInDL(instructions)] : fixed;
}

function valuesLoadedInDL(instructions: readonly IOInstruction[]): number[] {
  return instructions.flatMap(i => {
    if (i.instruction !== "MOV") return [];
    const { operation } = i as { operation?: { mode: string; out: unknown; src: unknown } };
    if (operation?.mode !== "reg<-imd") return [];
    return operation.out === "DL" || operation.out === "DX" ? [Number(operation.src)] : [];
  });
}

/** ¿Alguna instrucción IN/OUT del programa usa este puerto? */
export function usesIOPort(instructions: readonly IOInstruction[], port: number): boolean {
  return usedPorts(instructions).includes(port);
}

/** ¿Alguna instrucción IN/OUT del programa usa un puerto entre `from` y `to`? */
export function usesIORange(
  instructions: readonly IOInstruction[],
  from: number,
  to: number,
): boolean {
  return usedPorts(instructions).some(port => port >= from && port <= to);
}

/** Número de una instrucción INT ya ensamblada (también con constantes EQU). */
function intNumber(instruction: IOInstruction): number | null {
  if (instruction.instruction !== "INT") return null;
  try {
    return Number((instruction as { value?: unknown }).value);
  } catch {
    return null;
  }
}

/** Puerto del PIC donde se configura la línea IRQ1 (cualquier tecla del teclado). */
const PIC_IRQ1_PORT = 0x25;

/**
 * ¿Se muestran el Timer y el reloj? Siempre que el programa use sus puertos
 * (10h–11h). Si solo usa el PIC, también, salvo que se sepa qué otro dispositivo
 * pide la interrupción (teclado, impresora o DMA): ahí el Timer estaría de más.
 */
export function needsTimer(
  usesTimerPorts: boolean,
  needsPIC: boolean,
  otherInterruptSource: boolean,
): boolean {
  return usesTimerPorts || (needsPIC && !otherInterruptSource);
}

/**
 * Dispositivos que necesita un programa ya ensamblado, según los puertos que
 * usa con IN/OUT (con número o con constantes EQU) y los INT 6/7.
 *
 * Se usa al ejecutar (startRun) y también al abrir un ejemplo, para que el
 * alumno vea desde el principio los dispositivos con los que va a interactuar
 * (por ejemplo, el teclado en el contador de pulsaciones).
 */
export function detectProgramNeeds(
  instructions: readonly IOInstruction[],
  mayUsePIC = false,
): ProgramNeeds {
  const usesTimer = usesIORange(instructions, 0x10, 0x11);
  const usesPIC = usesIORange(instructions, 0x20, 0x2b) || mayUsePIC;
  const usesINT = (int: number) => instructions.some(i => intNumber(i) === int);
  const dma = usesIORange(instructions, DMA_FIRST_PORT, DMA_LAST_PORT);
  const printer = usesIORange(instructions, 0x40, 0x41);
  const keyboardInterrupt = usesIOPort(instructions, PIC_IRQ1_PORT);
  return {
    pic: usesPIC || usesTimer,
    timer: needsTimer(usesTimer, usesPIC || usesTimer, dma || printer || keyboardInterrupt),
    // INT 6 toma la tecla del puerto del teclado; el programa también puede
    // hacerlo con IN. Configurar IRQ1 en el PIC (puerto 25h) también
    // significa que el programa espera que se aprieten teclas.
    keyboard: usesINT(6) || usesIOPort(instructions, KEYBOARD_PORT) || keyboardInterrupt,
    // INT 7 le envía los caracteres a la pantalla; el programa también puede hacerlo con OUT
    screen: usesINT(7) || usesIOPort(instructions, SCREEN_PORT),
    switchesAndLeds: usesIORange(instructions, 0x30, 0x33),
    printer,
    trafficLight: usesIOPort(instructions, TRAFFIC_LIGHT_PORT),
    sevenSegment: usesIOPort(instructions, SEVEN_SEGMENT_PORT),
    pixelDisplay: usesIORange(instructions, PIXEL_DISPLAY_FIRST_PORT, PIXEL_DISPLAY_LAST_PORT),
    dma,
  };
}

/** Configuración de dispositivos (settings.devices) que corresponde a lo que necesita un programa. */
export function devicesForNeeds(needs: ProgramNeeds) {
  return {
    keyboard: needs.keyboard,
    screen: needs.screen,
    // La impresora va con el Handshake: si además se conectara al PIO, el
    // simulador rechaza la configuración ("io-printer-conflict").
    pio: needs.switchesAndLeds ? ("switches-and-leds" as const) : null,
    handshake: needs.printer ? ("printer" as const) : null,
    pic: needs.pic,
    timer: needs.pic && needs.timer,
    trafficLight: needs.trafficLight,
    sevenSegment: needs.sevenSegment,
    pixelDisplay: needs.pixelDisplay,
    dma: needs.dma,
  };
}

/** Nombres, para el alumno, de lo que se agrega porque el programa lo usa. */
export function describeExtras(needs: ProgramNeeds): string[] {
  const extras: string[] = [];
  // Con el PIC se conectan también el Timer y el reloj, salvo que no hagan falta
  if (needs.pic) extras.push("PIC");
  if (needs.pic && needs.timer) extras.push("Timer y reloj");
  if (needs.keyboard) extras.push("teclado");
  if (needs.screen) extras.push("pantalla");
  if (needs.switchesAndLeds) extras.push("llaves y luces (PIO)");
  if (needs.printer) extras.push("impresora (Handshake)");
  if (needs.trafficLight) extras.push("semáforo");
  if (needs.sevenSegment) extras.push("display de 7 segmentos");
  if (needs.pixelDisplay) extras.push("pantalla de píxeles");
  if (needs.dma) extras.push("DMA");
  return extras;
}

/** "a", "a y b", "a, b y c" */
export function joinSpanish(items: readonly string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`;
}
