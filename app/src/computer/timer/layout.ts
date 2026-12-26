/**
 * Ubicación del Timer. Arriba le pasan los buses (el más bajo, wr, en y = 815)
 * y abajo las líneas IRQ1 e IRQ2 (la más alta en y = 1010, con el DMA). A la
 * izquierda bajan HOLD y HLDA (x = 468) y a la derecha el chip select del DMA
 * (x = 700).
 */
export const TIMER_LEFT = 475;
export const TIMER_TOP = 834;
export const TIMER_WIDTH = 220;
export const TIMER_HEIGHT = 168;
