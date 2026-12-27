import { missions } from "./missions";
import type { Mission, MissionLevel } from "./types";

export type LevelInfo = {
  id: MissionLevel;
  /** Nombre del nivel en el mapa. */
  title: string;
  /** Temas del nivel, en pocas palabras. */
  topics: string;
  /** Nombre de la insignia que se gana al cumplir todas sus misiones. */
  badge: string;
  /** Ícono de lucide (clase de Tailwind). */
  icon: string;
  /** Clases de color (literales para que Tailwind las encuentre). */
  colors: {
    /** Insignia ganada: fondo y borde. */
    earned: string;
    /** Texto e íconos del nivel. */
    text: string;
    /** Barra de progreso. */
    bar: string;
  };
};

/**
 * Mapa de niveles: los temas en el orden en que se dan en la materia. Los
 * colores siguen la paleta de la memoria (datos verde, código azul, pila
 * amarillo, E/S fucsia).
 */
export const levels: LevelInfo[] = [
  {
    id: "registros",
    title: "Registros",
    topics: "MOV, ADD e INC entre registros",
    badge: "Manejo de registros",
    icon: "icon-[lucide--cpu]",
    colors: {
      earned: "border-sky-400 bg-sky-500/25",
      text: "text-sky-400",
      bar: "bg-sky-500",
    },
  },
  {
    id: "memoria",
    title: "Memoria",
    topics: "Variables, direcciones y [BL]",
    badge: "Variables en memoria",
    icon: "icon-[lucide--database]",
    colors: {
      earned: "border-emerald-400 bg-emerald-500/25",
      text: "text-emerald-400",
      bar: "bg-emerald-500",
    },
  },
  {
    id: "saltos",
    title: "Saltos",
    topics: "CMP, saltos condicionales y bucles",
    badge: "Decisiones y bucles",
    icon: "icon-[lucide--git-branch]",
    colors: {
      earned: "border-blue-400 bg-blue-500/25",
      text: "text-blue-400",
      bar: "bg-blue-500",
    },
  },
  {
    id: "pila",
    title: "Pila",
    topics: "PUSH, POP, CALL y RET",
    badge: "Pila y subrutinas",
    icon: "icon-[lucide--layers]",
    colors: {
      earned: "border-yellow-400 bg-yellow-500/25",
      text: "text-yellow-400",
      bar: "bg-yellow-500",
    },
  },
  {
    id: "interrupciones",
    title: "Interrupciones",
    topics: "INT, IRET, vector y dispositivos",
    badge: "Interrupciones y E/S",
    icon: "icon-[lucide--zap]",
    colors: {
      earned: "border-fuchsia-400 bg-fuchsia-500/25",
      text: "text-fuchsia-400",
      bar: "bg-fuchsia-500",
    },
  },
  {
    id: "errores",
    title: "Errores",
    topics: "Encontrá el error y corregilo",
    badge: "Detective de errores",
    icon: "icon-[lucide--bug]",
    colors: {
      earned: "border-orange-400 bg-orange-500/25",
      text: "text-orange-400",
      bar: "bg-orange-500",
    },
  },
  {
    id: "dibujo",
    title: "Dibujo",
    topics: "Bits, colores y la pantalla de píxeles",
    badge: "Artista de píxeles",
    icon: "icon-[lucide--grid-3x3]",
    colors: {
      earned: "border-rose-400 bg-rose-500/25",
      text: "text-rose-400",
      bar: "bg-rose-500",
    },
  },
  {
    id: "binario",
    title: "Binario",
    topics: "Bytes de las instrucciones, flags y saltos",
    badge: "Lector de bytes",
    icon: "icon-[lucide--binary]",
    colors: {
      earned: "border-teal-400 bg-teal-500/25",
      text: "text-teal-400",
      bar: "bg-teal-500",
    },
  },
  {
    id: "seguimiento",
    title: "Seguimiento",
    topics: "IP, MAR, MBR e IR en cada paso del ciclo",
    badge: "Seguidor del ciclo",
    icon: "icon-[lucide--table-2]",
    colors: {
      earned: "border-indigo-400 bg-indigo-500/25",
      text: "text-indigo-400",
      bar: "bg-indigo-500",
    },
  },
];

export function findLevel(id: MissionLevel): LevelInfo {
  return levels.find(l => l.id === id) ?? levels[0];
}

export function missionsOf(level: MissionLevel): Mission[] {
  return missions.filter(m => m.level === level);
}

/** Ids cumplidos que siguen existiendo (descarta ids viejos o datos rotos). */
export function validDone(completed: unknown): string[] {
  if (!Array.isArray(completed)) return [];
  return completed.filter(
    (id): id is string => typeof id === "string" && missions.some(m => m.id === id),
  );
}

export type LevelProgress = { level: LevelInfo; done: number; total: number; earned: boolean };

export function levelProgress(completed: unknown): LevelProgress[] {
  const done = validDone(completed);
  return levels.map(level => {
    const list = missionsOf(level.id);
    const count = list.filter(m => done.includes(m.id)).length;
    return { level, done: count, total: list.length, earned: count === list.length };
  });
}

/**
 * Si al cumplir `missionId` se completa su nivel (y antes no lo estaba),
 * devuelve ese nivel para festejar la insignia.
 */
export function newlyEarnedLevel(before: unknown, missionId: string): LevelInfo | null {
  const done = validDone(before);
  if (done.includes(missionId)) return null;
  const mission = missions.find(m => m.id === missionId);
  if (!mission) return null;
  const list = missionsOf(mission.level);
  const after = [...done, missionId];
  return list.every(m => after.includes(m.id)) ? findLevel(mission.level) : null;
}
