import { buscarEjemplos } from "@/editor/examples/search";

import { missionById, type Topic, topics } from "./topics";

export type Found = { kind: "Programa" | "Misión"; id: string; title: string; topic: Topic };

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

/** Misiones y ejemplos que coinciden con lo que escribió el alumno, en el orden del camino. */
export function searchPath(query: string): Found[] {
  const words = plain(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const files = new Map(
    buscarEjemplos(query).flatMap(g => g.ejemplos.map(e => [e.filename, e.nombre] as const)),
  );
  return topics.flatMap(topic => [
    ...[topic.example, ...topic.more.examples]
      .filter(file => files.has(file))
      .map(file => ({ kind: "Programa" as const, id: file, title: files.get(file)!, topic })),
    ...[...topic.missions, ...topic.more.missions]
      .map(missionById)
      .filter(mission => {
        const text = plain(`${mission.title} ${mission.statement} ${topic.title}`);
        return words.every(word => text.includes(word));
      })
      .map(mission => ({ kind: "Misión" as const, id: mission.id, title: mission.title, topic })),
  ]);
}
