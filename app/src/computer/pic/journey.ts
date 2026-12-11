/**
 * Recorrido de una interrupción por hardware a través del PIC, paso a paso,
 * para el panel «Interrupción paso a paso».
 *
 * Los pasos se reconocen en los eventos del simulador, en el mismo orden en
 * que ocurren: el dispositivo prende un bit de IRR, el PIC avisa por INTR, la
 * CPU responde con INTA, el PIC manda el ID por el bus de datos, la CPU apila
 * FLAGS e IP, lee el vector, ejecuta la rutina, la rutina manda el EOI y
 * IRET vuelve al programa.
 */
import { atom } from "jotai";

import { store } from "@/lib/jotai";

import type { SimulatorEvent } from "../shared/types";

export const JOURNEY_STEPS = [
  "request",
  "intr",
  "inta",
  "id",
  "stack",
  "vector",
  "routine",
  "eoi",
  "iret",
] as const;

export type JourneyStep = (typeof JOURNEY_STEPS)[number];

export type Journey = {
  /** Paso actual, o null si todavía no hubo ningún pedido. */
  step: JourneyStep | null;
  /** La interrupción ya terminó (después del IRET). */
  done: boolean;
  /** Línea IRQ que pidió la interrupción. */
  line: number | null;
  /** ID (número de interrupción) que mandó el PIC. */
  id: number | null;
  /** Dirección de la rutina leída del vector. */
  target: number | null;
  /** El pedido llegó, pero IMR bloquea esa línea. */
  masked: boolean;
  /** INTR está prendida pero la CPU tiene IF = 0. */
  waitingIF: boolean;
  /** Otra línea que pidió mientras se atendía esta (queda esperando en IRR). */
  queued: number | null;
  /** IRET llegó sin que la rutina mandara el EOI. */
  noEOI: boolean;
};

export const idleJourney: Journey = {
  step: null,
  done: false,
  line: null,
  id: null,
  target: null,
  masked: false,
  waitingIF: false,
  queued: null,
  noEOI: false,
};

export type JourneyTracking = {
  journey: Journey;
  IMR: number;
  IRR: number;
  /** Entre cpu:cycle.interrupt y el fin de ese ciclo. */
  inInterrupt: boolean;
};

export const initialJourneyTracking = (IMR = 0xff, IRR = 0): JourneyTracking => ({
  journey: idleJourney,
  IMR,
  IRR,
  inInterrupt: false,
});

const bit = (value: number, n: number) => ((value >> n) & 1) === 1;

/** Línea más prioritaria (bit más bajo) de `bits`, o null. */
function lowestLine(bits: number): number | null {
  for (let i = 0; i < 8; i++) if (bit(bits, i)) return i;
  return null;
}

/** El recorrido está en curso (entre el pedido y el IRET). */
function inProgress(journey: Journey): boolean {
  return journey.step !== null && !journey.done;
}

function startAt(step: JourneyStep, line: number | null, masked = false): Journey {
  return { ...idleJourney, step, line, masked };
}

/** Procesa un evento del simulador y devuelve el seguimiento actualizado. */
export function trackJourneyEvent(
  tracking: JourneyTracking,
  event: SimulatorEvent,
): JourneyTracking {
  const { journey } = tracking;
  const set = (patch: Partial<Journey>): JourneyTracking => ({
    ...tracking,
    journey: { ...journey, ...patch },
  });

  switch (event.type) {
    case "pic:register.update": {
      const value = Number(event.value.unsigned);

      if (event.register === "IMR") {
        const next = { ...tracking, IMR: value };
        if (journey.step === "request" && journey.line !== null) {
          next.journey = { ...journey, masked: bit(value, journey.line) };
        }
        return next;
      }

      if (event.register === "IRR") {
        const added = value & ~tracking.IRR;
        const next = { ...tracking, IRR: value };
        const line = lowestLine(added);
        if (line === null) return next;
        // Pedido nuevo mientras se atiende otro: queda esperando en IRR
        if (inProgress(journey) && journey.step !== "request") {
          next.journey = { ...journey, queued: line };
          return next;
        }
        next.journey = startAt("request", line, bit(tracking.IMR, line));
        return next;
      }

      if (event.register === "ISR") {
        const line = lowestLine(value);
        if (line !== null && journey.step === "inta") return set({ line });
        return tracking;
      }

      return tracking;
    }

    case "pic:intr.on": {
      if (journey.step === "request") return set({ step: "intr", masked: false });
      // Pedido que ya estaba en IRR y ahora la máscara lo deja pasar, o el
      // siguiente después de un EOI: si no hay otro en curso, empieza acá.
      if (!inProgress(journey)) {
        const line = lowestLine(tracking.IRR & ~tracking.IMR);
        return { ...tracking, journey: startAt("intr", line) };
      }
      return tracking;
    }

    case "cpu:int-check": {
      if (journey.step !== "intr") return tracking;
      return set({ waitingIF: event.intr && !event.IF });
    }

    case "cpu:cycle.interrupt":
      return { ...tracking, inInterrupt: true };

    case "cpu:inta.on": {
      if (journey.step === "intr" || journey.step === "inta") {
        return set({ step: "inta", waitingIF: false });
      }
      // Se atiende un pedido que esperaba (por ejemplo, el siguiente tras un IRET)
      const line = lowestLine(tracking.IRR & ~tracking.IMR);
      return { ...tracking, journey: startAt("inta", line) };
    }

    case "pic:int.send":
      if (!inProgress(journey)) return tracking;
      return set({ step: "id", id: Number(event.number.unsigned) });

    case "memory:write.ok":
      if (tracking.inInterrupt && (journey.step === "id" || journey.step === "stack")) {
        return set({ step: "stack" });
      }
      return tracking;

    case "memory:read.ok":
      if (tracking.inInterrupt && journey.step === "stack") {
        return set({ step: "vector", target: Number(event.value.unsigned) });
      }
      return tracking;

    case "cpu:cycle.end": {
      if (tracking.inInterrupt) {
        const next = { ...tracking, inInterrupt: false };
        if (journey.step === "vector") next.journey = { ...journey, step: "routine" };
        return next;
      }
      if (journey.step === "iret") return set({ done: true });
      return tracking;
    }

    case "pic:write":
      if (event.register === "EOI" && inProgress(journey) && journey.step !== "request") {
        return set({ step: "eoi" });
      }
      return tracking;

    case "cpu:cycle.start":
      if (
        event.instruction.name === "IRET" &&
        (journey.step === "routine" || journey.step === "eoi") &&
        !journey.done
      ) {
        return set({ step: "iret", noEOI: journey.step === "routine" });
      }
      return tracking;

    default:
      return tracking;
  }
}

export const picJourneyAtom = atom(idleJourney);

let tracking = initialJourneyTracking();

/** Llamado por `handleEvent` con cada evento del simulador. */
export function recordPicJourneyEvent(event: SimulatorEvent) {
  const next = trackJourneyEvent(tracking, event);
  if (next.journey !== tracking.journey) store.set(picJourneyAtom, next.journey);
  tracking = next;
}

export function resetPicJourney(IMR = 0xff, IRR = 0) {
  tracking = initialJourneyTracking(IMR, IRR);
  store.set(picJourneyAtom, idleJourney);
}

// ---------------------------------------------------------------------------
// Textos
// ---------------------------------------------------------------------------

/** Dispositivo conectado a cada línea del PIC. */
export const LINE_DEVICES = ["Timer", "Tecla F10", "Handshake", null] as const;

export function lineDevice(line: number | null): string {
  if (line === null) return "Un dispositivo";
  return LINE_DEVICES[line] ?? `El dispositivo de IRQ${line}`;
}

const hex = (n: number | null) =>
  n === null ? "?" : `${n.toString(16).toUpperCase().padStart(2, "0")}h`;

export const STEP_LABELS: Record<JourneyStep, { title: string; who: string }> = {
  request: { title: "Pedido (IRR)", who: "dispositivo → PIC" },
  intr: { title: "INTR", who: "PIC → CPU" },
  inta: { title: "INTA", who: "CPU → PIC" },
  id: { title: "Envía el ID", who: "PIC → CPU, bus de datos" },
  stack: { title: "Apila FLAGS e IP", who: "CPU → pila" },
  vector: { title: "Lee el vector", who: "memoria → IP" },
  routine: { title: "Rutina de atención", who: "CPU ejecuta la rutina" },
  eoi: { title: "EOI", who: "rutina → PIC" },
  iret: { title: "IRET", who: "pila → CPU" },
};

/** Explicación del paso actual, con los valores de esta interrupción. */
export function describeStep(journey: Journey): string {
  const { line, id, target } = journey;
  const irq = line === null ? "su línea" : `IRQ${line}`;
  const device = line === null ? "el dispositivo" : (LINE_DEVICES[line] ?? `IRQ${line}`);

  switch (journey.step) {
    case null:
      return "Esperando un pedido. Cuando un dispositivo pida atención, acá vas a ver cada paso.";
    case "request":
      return journey.masked
        ? `${lineDevice(line)} pidió por ${irq} y el PIC prendió el bit ${line} de IRR. Pero el bit ${line} de IMR está en 1: la línea está bloqueada y el PIC no avisa a la CPU.`
        : `${lineDevice(line)} pidió atención por ${irq}. El PIC prende el bit ${line} de IRR.`;
    case "intr":
      return journey.waitingIF
        ? "El PIC prendió INTR, pero la CPU tiene IF = 0 (CLI): sigue con su programa hasta que haya un STI."
        : `IMR no bloquea ${irq}: el PIC prende INTR para avisarle a la CPU. La CPU termina la instrucción que está ejecutando.`;
    case "inta":
      return "Al final de la instrucción la CPU vio INTR = 1 e IF = 1, y responde con INTA. El PIC pasa el pedido de IRR a ISR (en servicio).";
    case "id":
      return `El PIC manda el ID ${hex(id)} por el bus de datos. La CPU lo usa como número de interrupción.`;
    case "stack":
      return "La CPU guarda FLAGS e IP en la pila para poder volver después, y pone IF = 0.";
    case "vector":
      return `La CPU lee la entrada ${hex(id)} del vector de interrupciones: la rutina está en ${hex(target)}. IP ← ${hex(target)}.`;
    case "routine":
      return `Se ejecuta la rutina de atención de ${device}${target === null ? "" : ` (desde ${hex(target)})`}. Al terminar tiene que avisarle al PIC con EOI.`;
    case "eoi":
      return "La rutina escribió 20h en el puerto EOI (20h): el PIC apaga ISR y queda listo para otro pedido.";
    case "iret":
      if (journey.noEOI) {
        return "IRET vuelve al programa, pero la rutina no mandó el EOI: ISR sigue prendido y el PIC no va a avisar de otro pedido. Agregá MOV AL, 20h y OUT 20h, AL antes del IRET.";
      }
      return journey.done
        ? "Listo: IRET recuperó IP y FLAGS de la pila y el programa siguió donde se había interrumpido."
        : "IRET saca IP y FLAGS de la pila: el programa sigue donde se había interrumpido.";
  }
}
