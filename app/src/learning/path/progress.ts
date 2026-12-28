import { STEPS, type Topic, type TopicId, topics } from "./topics";

/** Lo que el alumno ya hizo, tal como está guardado (puede venir roto). */
export type Saved = {
  /** Pasos «Mirá» y «Probá» terminados (ver `stepKey`). */
  steps: unknown;
  missions: unknown;
  tutorials: unknown;
  firstCycleDone: boolean;
};

export type TopicProgress = { topic: Topic; done: boolean[]; count: number; complete: boolean };

/** Paso «Mirá» (0) o «Probá» (1) de un tema, como se guarda. No cambiar el formato. */
export const stepKey = (topic: TopicId, step: number) =>
  `${topic}:${step === 0 ? "mira" : "proba"}`;

export function pathProgress(saved: Saved): TopicProgress[] {
  const has = (list: unknown, id: string) => Array.isArray(list) && list.includes(id);
  return topics.map(topic => {
    const { look } = topic;
    const seen =
      has(saved.steps, stepKey(topic.id, 0)) ||
      (look.type === "first-cycle" && saved.firstCycleDone) ||
      (look.type === "tutorial" && has(saved.tutorials, look.tutorial));
    const done = [
      seen,
      has(saved.steps, stepKey(topic.id, 1)),
      ...topic.missions.map(id => has(saved.missions, id)),
    ];
    const count = done.filter(Boolean).length;
    return { topic, done, count, complete: count === STEPS };
  });
}

export type NextStep = { topic: Topic; step: number };

/**
 * El paso que sigue: el primero sin hacer del último tema en el que trabajó (o
 * del más avanzado que empezó); si ese ya está completo, el del tema siguiente.
 * Null si completó todo el camino.
 */
export function nextStep(progress: TopicProgress[], last: unknown): NextStep | null {
  let start = progress.findIndex(p => p.topic.id === last);
  if (start < 0) start = Math.max(progress.map(p => p.count > 0).lastIndexOf(true), 0);
  for (let i = 0; i < progress.length; i++) {
    const { topic, done, complete } = progress[(start + i) % progress.length];
    if (!complete) return { topic, step: done.indexOf(false) };
  }
  return null;
}
