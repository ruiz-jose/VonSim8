import { arg, type HelpEntry } from "./catalog-types";
import { parseNumber } from "./context";
import { portName } from "./ports";

const portOf = (text: string | undefined) => parseNumber(text ?? "");

/** Describe el puerto: "`50h` (el semáforo)". Si es una constante, sin nombre. */
const port = (ops: string[], i: number) => {
  const address = portOf(ops[i]);
  return address === null
    ? arg(ops, i, "puerto")
    : `${arg(ops, i, "puerto")} (${portName(address)})`;
};

const values = (ops: string[]) => {
  if (ops.length === 1 && ops[0] === "?") return "sin valor inicial (?)";
  if (ops.length === 1 && /^".*"$/.test(ops[0]))
    return `el texto ${arg(ops, 0, "")}: una celda por letra, con su código ASCII`;
  return ops.length === 1
    ? `el valor inicial ${arg(ops, 0, "valor")}`
    : `los valores ${ops.map(o => `\`${o}\``).join(", ")}`;
};

export const DATA_ENTRIES: Record<string, HelpEntry> = {
  IN: {
    kind: "io",
    title: "Leer de un dispositivo",
    syntax: "AL, puerto",
    what: ops => `Lee el puerto ${port(ops, 1)} y copia el valor en ${arg(ops, 0, "AL")}.`,
    changes: ops => [ops[0] || "AL"],
    flags: "Ninguno.",
  },
  OUT: {
    kind: "io",
    title: "Escribir en un dispositivo",
    syntax: "puerto, AL",
    what: ops => `Envía el valor de ${arg(ops, 1, "AL")} al puerto ${port(ops, 0)}.`,
    changes: ops => {
      const address = portOf(ops[0]);
      return [address === null ? "El dispositivo" : `Puerto ${ops[0]}`];
    },
    flags: "Ninguno.",
    tip: "Cada bit de AL controla una cosa: escribilo en binario (por ejemplo 00000101b) para ver cuál prendés.",
  },
  DB: {
    kind: "data",
    title: "Definir una variable",
    syntax: "nombre DB valor, valor, …",
    what: (ops, label) =>
      `Reserva ${ops.length > 1 ? `${ops.length} celdas` : "memoria"} con el nombre ${label ? `\`${label}\`` : "(sin nombre)"} y les pone ${values(ops)}.`,
    changes: (_, label) => [`Memoria (${label ?? "variable"})`],
    flags: "Ninguno: se arma antes de ejecutar.",
    tip: "Cada celda guarda 1 byte: de 0 a 255 (o de −128 a 127 con signo).",
  },
  DW: {
    kind: "data",
    title: "Definir una variable de 16 bits",
    syntax: "nombre DW valor",
    what: (ops, label) =>
      `Reserva 2 celdas por valor con el nombre ${label ? `\`${label}\`` : "(sin nombre)"} y les pone ${values(ops)}.`,
    changes: (_, label) => [`Memoria (${label ?? "variable"})`],
    flags: "Ninguno.",
    tip: "VonSim8 trabaja con datos de 8 bits: casi siempre conviene DB.",
  },
  EQU: {
    kind: "other",
    title: "Ponerle nombre a un número",
    syntax: "NOMBRE EQU valor",
    what: (ops, label) =>
      `Define la constante ${label ? `\`${label}\`` : "(sin nombre)"} = ${arg(ops, 0, "valor")}. No ocupa memoria: cada vez que escribís ese nombre, el ensamblador lo reemplaza por el número.`,
    changes: () => ["Nada (no ocupa memoria)"],
    flags: "Ninguno.",
    tip: "Sirve para que el programa se lea mejor: OUT SEMAFORO, AL en vez de OUT 50h, AL.",
  },
  ORG: {
    kind: "other",
    title: "Elegir dónde se guarda",
    syntax: "dirección",
    what: ops =>
      `Indica que lo que sigue (instrucciones o variables) se guarde en memoria a partir de la celda ${arg(ops, 0, "dirección")}.`,
    changes: () => ["Nada al ejecutar: ubica el código"],
    flags: "Ninguno.",
    tip: "La memoria va de 00h a FFh. Sin ORG, el programa empieza en 00h (o en 08h si usa interrupciones, para dejar lugar al vector).",
  },
  END: {
    kind: "other",
    title: "Fin del código",
    syntax: "(sin operandos)",
    what: () => "Marca el final del código fuente. Es opcional: lo que detiene la CPU es HLT.",
    changes: () => ["Nada"],
    flags: "Ninguno.",
  },
};
