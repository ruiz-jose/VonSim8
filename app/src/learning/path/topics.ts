import { AVAILABLE_TUTORIALS } from "@/components/educational/InteractiveTutorial";
import { type Ejemplo, gruposEjemplos } from "@/editor/examples/groups";
import { missions } from "@/missions/missions";
import type { Mission } from "@/missions/types";

/** Temas del camino. Los ids quedan guardados en el navegador: no cambiarlos. */
export type TopicId = "ciclo" | "binario" | "saltos" | "memoria" | "pila" | "es" | "interrupciones";

/** Explicaciones propias del camino (ver learning/looks). */
export type LookId = "binario" | "saltos" | "pila" | "es" | "interrupciones";

/** Qué se abre en «Mirá»: el recorrido inicial, un tutorial o una explicación corta. */
export type Look =
  | { type: "first-cycle"; title: string }
  | { type: "tutorial"; title: string; tutorial: string }
  | { type: "look"; title: string; look: LookId };

export type Topic = {
  id: TopicId;
  title: string;
  /** De qué se trata, en pocas palabras. */
  summary: string;
  /** Insignia que se gana al completar los cinco pasos. */
  badge: string;
  look: Look;
  /** Archivo del ejemplo de «Probá». */
  example: string;
  /** Las tres misiones de «Resolvé». */
  missions: [string, string, string];
  /** Lo que queda en «Para practicar más»: no hace falta para avanzar. */
  more: { tutorials?: string[]; examples: string[]; missions: string[] };
};

/**
 * El camino: los siete temas, en el orden en que se dan en la materia. Cada
 * ejemplo y cada misión está en un solo tema (lo exige topics.test.ts): al sumar
 * uno nuevo, ponerlo en `more` del tema que le toca.
 */
export const topics: Topic[] = [
  {
    id: "ciclo",
    title: "Ciclo de instrucción",
    summary: "Cómo la CPU busca y ejecuta",
    badge: "Seguidor del ciclo",
    look: { type: "first-cycle", title: "Tu primer ciclo" },
    example: "ciclo_instruccion.asm",
    missions: ["seguimiento-inmediato", "seguimiento-directo", "suma"],
    more: {
      tutorials: ["cpu-components", "registers"],
      examples: [
        "ciclo_registro_inmediato.asm",
        "ciclo_directo.asm",
        "sumador.asm",
        "multiplicar.asm",
      ],
      missions: [
        "seguimiento-guardar",
        "seguimiento-sin-pasos",
        "doble",
        "copiar-registros",
        "resta-memoria",
        "error-suma",
        "error-resta",
      ],
    },
  },
  {
    id: "binario",
    title: "Formato binario",
    summary: "Cada instrucción, en bytes",
    badge: "Lector de bytes",
    look: { type: "look", title: "De la instrucción a sus bytes", look: "binario" },
    example: "codificar.asm",
    missions: ["binario-registros", "binario-inmediato", "binario-detective"],
    more: { examples: [], missions: [] },
  },
  {
    id: "saltos",
    title: "Saltos y flags",
    summary: "Cómo decide un programa",
    badge: "Decisiones y bucles",
    look: { type: "look", title: "Cómo decide la CPU", look: "saltos" },
    example: "sumarsiiguales.asm",
    missions: ["binario-saltos", "mayor", "error-mayor"],
    more: {
      examples: ["sumarsimenor.asm", "bucle_condicion.asm"],
      missions: ["seguimiento-salto", "binario-cero", "binario-overflow", "par"],
    },
  },
  {
    id: "memoria",
    title: "Memoria y tablas",
    summary: "Variables, direcciones y [BL]",
    badge: "Variables en memoria",
    look: { type: "tutorial", title: "Memoria RAM", tutorial: "memory" },
    example: "ciclo_indirecto.asm",
    missions: ["tercero", "intercambiar", "sumar-tabla"],
    more: {
      examples: ["maximo_vector.asm"],
      missions: ["seguimiento-indirecto", "contar-ceros", "buscar", "error-bucle"],
    },
  },
  {
    id: "pila",
    title: "Pila y subrutinas",
    summary: "PUSH, POP, CALL y RET",
    badge: "Pila y subrutinas",
    look: { type: "look", title: "El último que entra, sale primero", look: "pila" },
    example: "pila_push_pop.asm",
    missions: ["pila-intercambio", "subrutina", "error-pila"],
    more: { examples: ["pila_call_ret.asm", "ciclo_saltos.asm"], missions: [] },
  },
  {
    id: "es",
    title: "Entrada y salida",
    summary: "Luces, píxeles, teclado e impresora",
    badge: "Conectado al mundo",
    look: { type: "look", title: "Cómo habla la CPU con un dispositivo", look: "es" },
    example: "semaforo.asm",
    missions: ["dibujo-puntas", "semaforo", "dibujo-bandera"],
    more: {
      examples: [
        "control_leds.asm",
        "display_7_segmentos.asm",
        "pixel_movil.asm",
        "pixel_letra_a.asm",
        "pixel_carita.asm",
        "pixel_corazon.asm",
        "leer_contrasena.asm",
        "impresora_sondeo.asm",
        "pantalla_out.asm",
        "teclado_in.asm",
      ],
      missions: ["dibujo-marciano", "dibujo-diagonal", "dibujo-suma", "dibujo-propio"],
    },
  },
  {
    id: "interrupciones",
    title: "Interrupciones y DMA",
    summary: "INT, IRET, vector y dispositivos",
    badge: "Experto en interrupciones",
    look: { type: "look", title: "Qué pasa cuando algo interrumpe", look: "interrupciones" },
    example: "holamundo.asm",
    missions: ["mensaje", "propia-int", "error-mensaje"],
    more: {
      examples: [
        "ingresar_caracter.asm",
        "pila_int_iret.asm",
        "division_por_cero.asm",
        "contador_press.asm",
        "timer_mensaje.asm",
        "impresora_interrupcion.asm",
        "dma_copiar.asm",
      ],
      missions: [],
    },
  },
];

/** Pasos de cada tema: Mirá, Probá y tres de Resolvé. */
export const STEPS = 5;

export const STEP_KINDS = ["Mirá", "Probá", "Resolvé", "Resolvé", "Resolvé"] as const;

const examples = new Map<string, Ejemplo>(
  gruposEjemplos.flatMap(g => g.ejemplos).map(e => [e.filename, e]),
);

export const exampleByFile = (filename: string): Ejemplo => examples.get(filename)!;
export const missionById = (id: string): Mission => missions.find(m => m.id === id)!;
export const tutorialById = (id: string) => AVAILABLE_TUTORIALS.find(t => t.id === id)!;

export function findTopic(id: unknown): Topic | null {
  return topics.find(t => t.id === id) ?? null;
}

export function stepTitle(topic: Topic, step: number): string {
  if (step === 0) return topic.look.title;
  if (step === 1) return exampleByFile(topic.example).nombre;
  return missionById(topic.missions[step - 2]).title;
}

/** En qué tema está una misión, y qué paso es (null si es de «Para practicar más»). */
export function placeOfMission(id: string): { topic: Topic; step: number | null } | null {
  for (const topic of topics) {
    const index = topic.missions.indexOf(id);
    if (index >= 0) return { topic, step: index + 2 };
    if (topic.more.missions.includes(id)) return { topic, step: null };
  }
  return null;
}
