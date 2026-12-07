/**
 * Qué papel cumple cada celda en la pila.
 *
 * En VonSim8 la pila crece hacia las direcciones bajas: SP empieza en FFh
 * (el fondo, que nunca se escribe) y cada PUSH primero decrementa SP y después
 * escribe en esa dirección. Por eso SP siempre apunta al último dato guardado
 * (el tope) y los datos de la pila ocupan desde SP hasta FEh.
 */

/** Dirección inicial de SP: el fondo de la pila. Nunca se escribe. */
export const STACK_BOTTOM = 0xff;

/**
 * - `top`: la celda a la que apunta SP (el último dato guardado).
 * - `data`: un dato guardado debajo del tope.
 * - `empty`: SP en el fondo, la pila no tiene datos.
 */
export type StackRole = "top" | "data" | "empty";

export function stackRoleAt(address: number, sp: number): StackRole | null {
  if (sp >= STACK_BOTTOM) return address === sp ? "empty" : null;
  if (address === sp) return "top";
  if (address > sp && address < STACK_BOTTOM) return "data";
  return null;
}

/** Explicación de la celda para la ventana emergente. */
export function describeStackRole(role: StackRole): string {
  switch (role) {
    case "top":
      return "Tope de la pila: SP apunta acá. El próximo POP lee este byte; el próximo PUSH escribe en la celda anterior (SP − 1).";
    case "data":
      return "Dato guardado en la pila. Sale después de los que están más arriba (el último en entrar es el primero en salir).";
    case "empty":
      return "La pila está vacía: SP está en el fondo (FFh). El primer PUSH escribe en FEh.";
  }
}
