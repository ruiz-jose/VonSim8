/**
 * Cómo se dibuja cada entrada del vector de interrupciones (posiciones 00h a
 * 07h). Cada entrada guarda la dirección de una rutina, así que el ícono
 * representa a esa rutina: una pantalla para INT 7, un teclado para INT 6,
 * una bandera de fin para INT 5 y una campana para las rutinas del programa
 * (por ejemplo, las que atienden al PIC).
 */

export type VectorRoutineKind = "end" | "keyboard" | "screen" | "user" | "empty" | "unknown";

export type VectorRoutineStyle = {
  /** Clase de Iconify (lucide) del ícono. */
  icon: string;
  /** Nombre corto de la rutina para el título y la ventana emergente. */
  name: string;
  /** Colores del rótulo con el ícono. */
  badge: string;
  /** Fondo de la celda de la entrada. */
  cell: string;
  /** Borde izquierdo de la entrada y de las celdas de la rutina a la que apunta. */
  border: string;
};

export const VECTOR_SIZE = 8;

/** Rutinas del sistema: dirección de inicio, último byte y estilo. */
const SYSTEM_ROUTINES = [
  { kind: "end", int: 5, start: 0xb0, end: 0xb0 },
  { kind: "keyboard", int: 6, start: 0xc0, end: 0xcb },
  { kind: "screen", int: 7, start: 0xd0, end: 0xe4 },
] as const;

export const vectorRoutineStyles: Record<VectorRoutineKind, VectorRoutineStyle> = {
  end: {
    icon: "icon-[lucide--flag]",
    name: "Fin del programa",
    badge: "bg-rose-600 text-white",
    cell: "bg-rose-950/70",
    border: "border-l-4 border-rose-500",
  },
  keyboard: {
    icon: "icon-[lucide--keyboard]",
    name: "Leer una tecla",
    badge: "bg-sky-600 text-white",
    cell: "bg-sky-950/70",
    border: "border-l-4 border-sky-500",
  },
  screen: {
    icon: "icon-[lucide--monitor]",
    name: "Mostrar en pantalla",
    badge: "bg-emerald-600 text-white",
    cell: "bg-emerald-950/70",
    border: "border-l-4 border-emerald-500",
  },
  user: {
    icon: "icon-[lucide--bell-ring]",
    name: "Rutina del programa",
    badge: "bg-violet-600 text-white",
    cell: "bg-violet-950/70",
    border: "border-l-4 border-violet-500",
  },
  empty: {
    icon: "icon-[lucide--circle-dashed]",
    name: "Entrada libre",
    badge: "bg-stone-700 text-stone-400",
    cell: "bg-stone-800",
    border: "border-l-4 border-stone-500",
  },
  unknown: {
    icon: "icon-[lucide--corner-down-right]",
    name: "Dirección de una rutina",
    badge: "bg-orange-600 text-white",
    cell: "bg-orange-950/60",
    border: "border-l-4 border-orange-500",
  },
};

export type VectorEntry = {
  kind: VectorRoutineKind;
  /** Número de interrupción (igual a la posición de la entrada). */
  int: number;
  /** Dirección a la que apunta la entrada. */
  target: number;
  /** Etiqueta del código en esa dirección, si la rutina es del programa. */
  routineLabel: string | null;
  /** Interrupción del sistema cuya rutina está en `target`, si la hay. */
  systemInt: number | null;
};

export function isVectorAddress(address: number) {
  return address >= 0 && address < VECTOR_SIZE;
}

/**
 * Qué rutina representa la entrada `int` del vector según el valor que guarda.
 * `codeLabelAt` devuelve la etiqueta del código en una dirección (o null).
 */
export function vectorEntry(
  int: number,
  target: number,
  codeLabelAt: (address: number) => string | null,
): VectorEntry {
  const system = SYSTEM_ROUTINES.find(routine => routine.start === target);
  if (system) {
    return { kind: system.kind, int, target, routineLabel: null, systemInt: system.int };
  }
  const label = codeLabelAt(target);
  if (label) return { kind: "user", int, target, routineLabel: label, systemInt: null };
  if (target === 0) return { kind: "empty", int, target, routineLabel: null, systemInt: null };
  return { kind: "unknown", int, target, routineLabel: null, systemInt: null };
}

/** Rutina del sistema a la que pertenece una dirección (para colorear su borde). */
export function systemRoutineKindAt(address: number): VectorRoutineKind | null {
  return (
    SYSTEM_ROUTINES.find(routine => address >= routine.start && address <= routine.end)?.kind ??
    null
  );
}

/** Texto que explica la entrada, para el título y la ventana emergente. */
export function describeVectorEntry(entry: VectorEntry) {
  const hex = entry.target.toString(16).toUpperCase().padStart(2, "0") + "h";
  const style = vectorRoutineStyles[entry.kind];
  if (entry.kind === "empty") return `INT ${entry.int}: entrada libre (sin rutina asignada)`;
  if (entry.kind === "user") return `INT ${entry.int} → ${hex}: rutina "${entry.routineLabel}"`;
  if (entry.kind === "unknown") return `INT ${entry.int} → ${hex}`;
  return `INT ${entry.int} → ${hex}: ${style.name.toLowerCase()}`;
}
