import type { RegisterKey } from "./springs";

/** Nombre completo y rol de cada registro, para la ventana que se abre al hacer clic. */
export type RegisterInfo = {
  /** Nombre completo. */
  fullName: string;
  /** Para qué sirve, en una o dos frases cortas. */
  role: string;
  /** Guarda la dirección de una celda: la ventana dice a cuál apunta ahora. */
  pointsTo?: boolean;
};

const general = (name: string): RegisterInfo => ({
  fullName: "Registro de uso general",
  role: `Guarda datos del programa. Lo usás vos en las instrucciones, por ejemplo MOV\u00a0${name},\u00a05.`,
});

const irqLine = (line: number, device: string): RegisterInfo => ({
  fullName: `Número de interrupción de IRQ${line}`,
  role: `Cuando ${device} interrumpe, el PIC le manda este número a la CPU: es la posición del vector que tiene la dirección de la rutina.`,
});

const pixelRowInfo = (row: number): RegisterInfo => ({
  fullName: `Fila ${row} de la pantalla de píxeles`,
  role: "Cada bit es un píxel: 1 prendido, 0 apagado. El bit 7 es el de la izquierda.",
});

/** Solo los registros que se ven en pantalla (RegisterKey incluye otros internos). */
export const registerInfo: Partial<Record<RegisterKey, RegisterInfo>> = {
  "cpu.AL": general("AL"),
  "cpu.BL": general("BL"),
  "cpu.CL": general("CL"),
  "cpu.DL": general("DL"),
  "cpu.IP": {
    fullName: "Puntero de instrucción",
    role: "Dirección del próximo byte del programa que la CPU va a buscar.",
    pointsTo: true,
  },
  "cpu.SP": {
    fullName: "Puntero de pila",
    role: "Dirección del tope de la pila. Baja con PUSH y sube con POP.",
    pointsTo: true,
  },
  "cpu.IR": {
    fullName: "Registro de instrucción",
    role: "Guarda el código de la instrucción que la CPU está ejecutando.",
  },
  "cpu.MAR": {
    fullName: "Registro de dirección de memoria",
    role: "Dirección que la CPU pone en el bus de direcciones para leer o escribir.",
  },
  "cpu.MBR": {
    fullName: "Registro de datos de memoria",
    role: "Byte que va o viene por el bus de datos.",
  },
  "cpu.id": {
    fullName: "Registro interno de dato",
    role: "La CPU guarda acá un dato por un momento, mientras ejecuta la instrucción.",
  },
  "cpu.ri": {
    fullName: "Registro interno de dirección",
    role: "La CPU guarda acá una dirección por un momento, mientras ejecuta la instrucción.",
  },

  "pio.PA": {
    fullName: "Datos del puerto A",
    role: "Cada bit es una línea conectada al dispositivo.",
  },
  "pio.PB": {
    fullName: "Datos del puerto B",
    role: "Cada bit es una línea conectada al dispositivo.",
  },
  "pio.CA": {
    fullName: "Configuración del puerto A",
    role: "Sentido de cada bit de PA: 1 es entrada y 0 es salida.",
  },
  "pio.CB": {
    fullName: "Configuración del puerto B",
    role: "Sentido de cada bit de PB: 1 es entrada y 0 es salida.",
  },

  "handshake.DATA": {
    fullName: "Datos del Handshake",
    role: "Carácter a imprimir, en ASCII. Al escribirlo, se manda solo a la impresora.",
  },
  "handshake.STATE": {
    fullName: "Estado del Handshake",
    role: "Bit 0: la impresora está ocupada. Bit 1: strobe. Bit 7: permite interrumpir.",
  },

  "timer.CONT": {
    fullName: "Contador del Timer",
    role: "Suma 1 con cada tic del reloj.",
  },
  "timer.COMP": {
    fullName: "Comparador del Timer",
    role: "Cuando CONT llega a este valor, el Timer interrumpe por IRQ0.",
  },

  "pic.IMR": {
    fullName: "Máscara de interrupciones",
    role: "Un bit por línea IRQ: 1 la bloquea y 0 la habilita.",
  },
  "pic.IRR": {
    fullName: "Pedidos de interrupción",
    role: "Un bit por línea IRQ: 1 si hay un pedido esperando.",
  },
  "pic.ISR": {
    fullName: "Interrupción en servicio",
    role: "Un bit por línea IRQ: 1 si la CPU la está atendiendo.",
  },
  "pic.IRQ0": irqLine(0, "el Timer"),
  "pic.IRQ1": irqLine(1, "el teclado"),
  "pic.IRQ2": irqLine(2, "el Handshake"),
  "pic.IRQ3": irqLine(3, "el DMA"),

  "dma.ORIG": {
    fullName: "Origen de la copia",
    role: "Dirección de donde el DMA lee el próximo byte.",
    pointsTo: true,
  },
  "dma.DEST": {
    fullName: "Destino de la copia",
    role: "Dirección donde el DMA escribe el próximo byte.",
    pointsTo: true,
  },
  "dma.CONT": {
    fullName: "Contador del DMA",
    role: "Cantidad de bytes que faltan copiar.",
  },
  "dma.CTRL": {
    fullName: "Control del DMA",
    role: "Bit 0: arranca la copia. Bit 1: modo ráfaga (1) o robo de ciclo (0).",
  },
  "dma.DATA": {
    fullName: "Byte en tránsito",
    role: "Byte que el DMA leyó del origen y va a escribir en el destino.",
  },

  "trafficLight.PORT": {
    fullName: "Puerto del semáforo",
    role: "Cada bit prende una luz: bit 0 rojo, bit 1 amarillo y bit 2 verde.",
  },
  "sevenSegment.PORT": {
    fullName: "Puerto del display",
    role: "Cada bit prende un segmento: del bit 0 (a) al bit 6 (g). El bit 7 es el punto.",
  },
  "screen.PORT": {
    fullName: "Puerto de la pantalla",
    role: "Código ASCII del carácter que mandó la CPU. La pantalla lo guarda en su memoria de video y lo dibuja.",
  },
  "keyboard.PORT": {
    fullName: "Puerto del teclado",
    role: "Código ASCII de la última tecla que se apretó. La CPU lo lee con IN; si todavía no hay una tecla nueva, espera.",
  },
  "pixelDisplay.ROW0": pixelRowInfo(0),
  "pixelDisplay.ROW1": pixelRowInfo(1),
  "pixelDisplay.ROW2": pixelRowInfo(2),
  "pixelDisplay.ROW3": pixelRowInfo(3),
  "pixelDisplay.ROW4": pixelRowInfo(4),
  "pixelDisplay.ROW5": pixelRowInfo(5),
  "pixelDisplay.ROW6": pixelRowInfo(6),
  "pixelDisplay.ROW7": pixelRowInfo(7),
  "pixelDisplay.COLOR": {
    fullName: "Color de la pantalla de píxeles",
    role: "Color de las filas que se escriban después: bit 0 rojo, bit 1 verde y bit 2 azul. Se pueden combinar.",
  },
};
