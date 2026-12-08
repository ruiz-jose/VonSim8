/**
 * Paleta por tipo de contenido. Cada "cosa" del simulador tiene un único
 * color, igual en la memoria, en los rótulos y en la leyenda:
 *
 * - Código (instrucciones del programa): azul
 * - Datos (variables DB): verde
 * - Pila (entre SP y el fondo): amarillo
 * - E/S (vector de interrupciones y rutinas de teclado y pantalla): fucsia
 *
 * Los colores funcionan en modo claro y oscuro porque la escala de Tailwind
 * se invierte con el tema (ver tailwind.config.ts).
 */

export type ContentKind = "code" | "data" | "stack" | "io";

export type KindColors = {
  /** Nombre corto para la leyenda. */
  name: string;
  /** Explicación breve (título de la leyenda). */
  description: string;
  /** Borde izquierdo de una celda de memoria. */
  border: string;
  /** Rótulo pequeño dentro de la celda (mnemónico, variable...). */
  badge: string;
  /** Punto de color de la leyenda. */
  dot: string;
};

export const kindColors: Record<ContentKind, KindColors> = {
  code: {
    name: "Código",
    description: "Instrucciones del programa",
    border: "border-l-4 border-l-blue-500",
    badge: "bg-blue-900/80 text-blue-200",
    dot: "bg-blue-500",
  },
  data: {
    name: "Datos",
    description: "Variables definidas con DB",
    border: "border-l-4 border-l-emerald-500",
    badge: "bg-emerald-900/80 text-emerald-200",
    dot: "bg-emerald-500",
  },
  stack: {
    name: "Pila",
    description: "Lo guardado con PUSH, CALL o INT, entre SP y el fondo (FFh)",
    border: "border-l-4 border-l-yellow-500",
    badge: "bg-yellow-500 text-stone-900",
    dot: "bg-yellow-400",
  },
  io: {
    name: "E/S",
    description: "Vector de interrupciones y rutinas de teclado y pantalla",
    border: "border-l-4 border-l-fuchsia-500",
    badge: "bg-fuchsia-600 text-white",
    dot: "bg-fuchsia-500",
  },
};
