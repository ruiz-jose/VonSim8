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
  /** Ícono o rótulo con fondo pleno (ventana emergente). */
  badge: string;
  /** Fondo y borde de una celda de memoria con este contenido. */
  cell: string;
  /** Texto del rótulo de una celda de memoria. */
  label: string;
  /** Punto de color de la leyenda. */
  dot: string;
};

export const kindColors: Record<ContentKind, KindColors> = {
  code: {
    name: "Código",
    description: "Instrucciones del programa",
    badge: "bg-blue-900/80 text-blue-200",
    cell: "border-blue-600/70 bg-blue-900/50",
    label: "text-blue-200",
    dot: "bg-blue-500",
  },
  data: {
    name: "Datos",
    description: "Variables definidas con DB",
    badge: "bg-emerald-900/80 text-emerald-200",
    cell: "border-emerald-600/70 bg-emerald-900/50",
    label: "text-emerald-200",
    dot: "bg-emerald-500",
  },
  stack: {
    name: "Pila",
    description: "Lo guardado con PUSH, CALL o INT, entre SP y el fondo (FFh)",
    badge: "bg-yellow-500 text-stone-900",
    cell: "border-yellow-600/70 bg-yellow-900/50",
    label: "text-yellow-200",
    dot: "bg-yellow-400",
  },
  io: {
    name: "E/S",
    description: "Vector de interrupciones y rutinas de teclado y pantalla",
    badge: "bg-fuchsia-600 text-white",
    cell: "border-fuchsia-600/70 bg-fuchsia-900/50",
    label: "text-fuchsia-200",
    dot: "bg-fuchsia-500",
  },
};
