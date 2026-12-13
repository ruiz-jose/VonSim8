/**
 * Ubicación del DMA en la computadora y recorrido de sus líneas.
 *
 * Va debajo del PIC (a la izquierda, como el PIC). Todas sus líneas entran por
 * el borde derecho: HOLD (sube a la CPU), HLDA (baja de la CPU), chip select,
 * bus de direcciones, de datos, rd y wr. Por arriba sale IRQ3 hacia el PIC,
 * justo debajo del ID de esa línea (x = 406, ver IRQ_PATHS en ControlLines).
 *
 * HOLD y HLDA bajan de la CPU por el pasillo que queda entre el PIC y el
 * Timer (x = 458 y 468). El chip select baja a la derecha del Timer (x = 700).
 */
export const DMA_LEFT = 0;
export const DMA_WIDTH = 450;
export const DMA_HEIGHT = 190;

/** Borde superior: debajo del PIC (deja lugar a las líneas IRQ que llegan al PIC). */
export function dmaTop(hasPIC: boolean): number {
  return hasPIC ? 1040 : 700;
}

const RIGHT = DMA_LEFT + DMA_WIDTH;

/** Alturas (y) a las que entra cada línea por el borde derecho del DMA. */
export function dmaRows(top: number) {
  return {
    hold: top + 16,
    hlda: top + 28,
    cs: top + 48,
    address: top + 68,
    data: top + 88,
    rd: top + 108,
    wr: top + 124,
  };
}

export function dmaPaths(hasPIC: boolean) {
  const top = dmaTop(hasPIC);
  const y = dmaRows(top);
  return {
    /** DMA → CPU: pide el bus */
    hold: `M ${RIGHT} ${y.hold} H 458 V 482`,
    /** CPU → DMA: cede el bus */
    hlda: `M 468 482 V ${y.hlda} H ${RIGHT}`,
    cs: `M 700 569 V ${y.cs} H ${RIGHT}`,
    // Ramales de los buses (desde la CPU hacia el DMA)
    address: `M 725 349 V ${y.address} H ${RIGHT}`,
    data: `M 765 249 V ${y.data} H ${RIGHT}`,
    rd: `M 780 420 V ${y.rd} H ${RIGHT}`,
    wr: `M 790 440 V ${y.wr} H ${RIGHT}`,
    /** DMA → PIC: terminó (IRQ3) */
    irq: `M 406 ${top} V 950`,
  };
}

/**
 * Recorridos cuando el DMA maneja el bus: salen del DMA y llegan a la
 * memoria (o, el dato leído, de la memoria al DMA).
 */
export function dmaMasterPaths(hasPIC: boolean) {
  const y = dmaRows(dmaTop(hasPIC));
  return {
    address: `M ${RIGHT} ${y.address} H 725 V 349 H 800`,
    dataToMemory: `M ${RIGHT} ${y.data} H 765 V 249 H 800`,
    dataFromMemory: `M 800 249 H 765 V ${y.data} H ${RIGHT}`,
    rd: `M ${RIGHT} ${y.rd} H 780 V 420 H 800`,
    wr: `M ${RIGHT} ${y.wr} H 790 V 440 H 800`,
  };
}

/**
 * Líneas de pedido de interrupción que llegan al PIC desde la derecha: con el
 * DMA debajo del PIC pasan por el espacio entre los dos.
 */
export const IRQ_PATHS_WITH_DMA = {
  int1: "M 1850 500 V 1200 H 880 V 1022 H 258 V 950",
  int2: "M 900 1075 H 870 V 1010 H 332 V 950",
};
