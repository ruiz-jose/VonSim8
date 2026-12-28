import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

import {
  type FirstCycleProgress,
  firstCycleProgressAtom,
  firstCycleViewAtom,
} from "@/first-cycle/state";
import { store } from "@/lib/jotai";
import { getSyntax } from "@/lib/syntax";
import { completedMissionsAtom } from "@/missions/state";
import { encodeShared } from "@/share/link";

import { completedTutorialsAtom, learningOpenAtom, learningViewAtom } from "../state";
import { nextStep, pathProgress, stepKey } from "./progress";
import type { Topic, TopicId } from "./topics";

/** Pasos «Mirá» y «Probá» terminados. Las misiones se guardan aparte, como siempre. */
export const pathStepsAtom = atomWithStorage<string[]>("vonsim8-path-steps", [], undefined, {
  getOnInit: true,
});

/** Último tema en el que trabajó, para «Seguí donde dejaste». */
export const lastTopicAtom = atomWithStorage<TopicId | null>(
  "vonsim8-path-topic",
  null,
  undefined,
  { getOnInit: true },
);

/** Tema cuyo ejemplo de «Probá» está abierto en el editor. */
export const tryingAtom = atomWithStorage<TopicId | null>("vonsim8-path-trying", null, undefined, {
  getOnInit: true,
});

/**
 * Ejemplo que se pidió desde el camino. Lo abre SharedLinkOpener, que antes
 * puede preguntar: recién si se abre, pasa a ser el paso en curso.
 */
const requested = { topic: null as Topic | null, fromPath: false };

export const pathProgressAtom = atom(get =>
  pathProgress({
    steps: get(pathStepsAtom),
    missions: get(completedMissionsAtom),
    tutorials: get(completedTutorialsAtom),
    firstCycleDone: (get(firstCycleProgressAtom) as FirstCycleProgress | null)?.status === "done",
  }),
);

export const nextStepAtom = atom(get => nextStep(get(pathProgressAtom), get(lastTopicAtom)));

/** Se abrió un ejemplo o un programa en el editor: ¿es el de «Probá» que se pidió? */
export function programOpened(filename: string | null) {
  const { topic } = requested;
  requested.topic = null;
  store.set(tryingAtom, topic && topic.example === filename ? topic.id : null);
}

/**
 * ¿Lo que se está abriendo se eligió en «Aprender»? Entonces no hace falta
 * avisarlo: el aviso taparía la tarjeta del paso. También sirve para cancelar.
 */
export function takeFromPath(): boolean {
  const { fromPath } = requested;
  requested.fromPath = false;
  return fromPath;
}

export function openTopic(id: TopicId) {
  store.set(learningViewAtom, { screen: "topic", topic: id });
  store.set(learningOpenAtom, true);
}

/** Abre una misión en el editor. Cuida lo que el alumno tenga escrito. */
export function openMission(id: string) {
  store.set(learningOpenAtom, false);
  requested.fromPath = true;
  window.location.hash = encodeShared({ type: "mission", value: id, syntax: getSyntax() });
}

/** Abre un ejemplo en el editor; si había algo escrito, pregunta antes. */
export function openExample(filename: string) {
  store.set(learningOpenAtom, false);
  requested.fromPath = true;
  window.location.hash = encodeShared({ type: "example", value: filename, syntax: getSyntax() });
}

export function openStep(topic: Topic, step: number) {
  store.set(lastTopicAtom, topic.id);
  if (step >= 2) return openMission(topic.missions[step - 2]);
  if (step === 1) {
    requested.topic = topic;
    return openExample(topic.example);
  }
  if (topic.look.type === "first-cycle") {
    store.set(learningOpenAtom, false);
    store.set(firstCycleViewAtom, "tour");
    return;
  }
  store.set(
    learningViewAtom,
    topic.look.type === "tutorial"
      ? { screen: "tutorial", tutorial: topic.look.tutorial, topic: topic.id, step: true }
      : { screen: "look", topic: topic.id },
  );
  store.set(learningOpenAtom, true);
}

/** Da por hecho «Mirá» o «Probá» y pasa al paso que sigue. */
export function finishStep(topic: Topic, step: 0 | 1) {
  const key = stepKey(topic.id, step);
  const saved: unknown = store.get(pathStepsAtom);
  const steps = Array.isArray(saved) ? (saved as string[]) : [];
  if (!steps.includes(key)) store.set(pathStepsAtom, [...steps, key]);
  store.set(lastTopicAtom, topic.id);

  const next = store.get(nextStepAtom);
  // Tema completo: primero se ve la insignia
  if (next?.topic.id !== topic.id) openTopic(topic.id);
  else openStep(next.topic, next.step);
}
