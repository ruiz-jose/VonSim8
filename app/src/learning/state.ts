import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import type { TopicId } from "./path/topics";

/** Pantallas de «Aprender». */
export type LearningView =
  | { screen: "path" }
  | { screen: "topic"; topic: TopicId }
  | { screen: "look"; topic: TopicId }
  /** `step`: es el «Mirá» del tema, no una lectura de «Para practicar más». */
  | { screen: "tutorial"; tutorial: string; topic: TopicId; step: boolean }
  | { screen: "search" }
  | { screen: "help" };

/** Si «Aprender» está abierto. */
export const learningOpenAtom = atom(false);

export const learningViewAtom = atom({ screen: "path" } as LearningView);

/** Tutoriales terminados al menos una vez. */
export const completedTutorialsAtom = atomWithStorage<string[]>("vonsim8-tutorials-done", []);
