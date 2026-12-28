import { convertSyntax, type Syntax } from "@vonsim/assembler";
import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import { inSyntax } from "@/lib/syntax";

import { missions } from "./missions";
import type { Mission, MissionResult } from "./types";

/** Misión abierta (null si no hay ninguna). */
export const activeMissionIdAtom = atomWithStorage<string | null>("vonsim8-mission", null);

/** Misiones cumplidas al menos una vez. */
export const completedMissionsAtom = atomWithStorage<string[]>("vonsim8-missions-done", []);

/** Último resultado de "Verificar" para la misión abierta. */
export const missionResultAtom = atom(null as MissionResult | null);

export function findMission(id: unknown): Mission | null {
  return typeof id === "string" ? (missions.find(m => m.id === id) ?? null) : null;
}

/** Ids cumplidos que siguen existiendo (descarta ids viejos o datos rotos). */
export function validDone(completed: unknown): string[] {
  if (!Array.isArray(completed)) return [];
  return completed.filter((id): id is string => findMission(id) !== null);
}

const codeKey = (id: string) => `vonsim8-mission-code-${id}`;
/** Programa que había en el editor antes de abrir una misión, para devolverlo al salir. */
const PREVIOUS_KEY = "vonsim8-mission-previous";

function editorText(): string {
  return window.codemirror?.state.doc.toString() ?? "";
}

function setEditorText(text: string) {
  const view = window.codemirror;
  if (!view) return;
  view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: text } });
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sin almacenamiento (modo privado): la misión funciona igual, sin recordar el código.
  }
}

/** Guarda el código de la misión abierta, para retomarlo después. */
export function saveMissionCode(id: string) {
  write(codeKey(id), editorText());
}

/**
 * Pone en el editor el código de la misión: lo que el alumno ya había escrito
 * o, la primera vez, el código inicial.
 */
export function loadMissionCode(mission: Mission, current: string | null) {
  if (current) saveMissionCode(current);
  else write(PREVIOUS_KEY, editorText());
  setEditorText(read(codeKey(mission.id)) ?? inSyntax(mission.starter));
}

/** Al cambiar de sintaxis, convierte lo que el alumno dejó guardado en cada misión. */
export function convertSavedMissions(to: Syntax) {
  for (const key of [PREVIOUS_KEY, ...missions.map(m => codeKey(m.id))]) {
    const saved = read(key);
    if (saved !== null) write(key, convertSyntax(saved, to));
  }
}

/** Vuelve a empezar la misión desde el código inicial. */
export function restartMissionCode(mission: Mission) {
  const starter = inSyntax(mission.starter);
  setEditorText(starter);
  write(codeKey(mission.id), starter);
}

/** Al salir de la misión, devuelve el programa que había antes. */
export function leaveMissionCode(current: string) {
  saveMissionCode(current);
  const previous = read(PREVIOUS_KEY);
  if (previous !== null) setEditorText(previous);
}

/** Programa que vuelve al editor al salir de la misión abierta. */
export function programOutsideMission(): string {
  return read(PREVIOUS_KEY) ?? "";
}

export function currentCode(): string {
  return editorText();
}
