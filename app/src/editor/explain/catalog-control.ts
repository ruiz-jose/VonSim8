import { arg, type HelpEntry, plain } from "./catalog-types";
import { JUMP_FLAGS } from "./example";

const JUMP_MEANING: Record<string, string> = {
  JZ: "el resultado fue cero; después de CMP, los dos valores son iguales",
  JNZ: "el resultado no fue cero; después de CMP, los valores son distintos",
  JC: "hubo acarreo o préstamo; después de CMP, el primero es menor (sin signo)",
  JNC: "no hubo acarreo; después de CMP, el primero es mayor o igual (sin signo)",
  JS: "el resultado es negativo (bit 7 en 1)",
  JNS: "el resultado es positivo o cero (bit 7 en 0)",
  JO: "hubo desbordamiento: el resultado con signo no entra en 8 bits",
  JNO: "no hubo desbordamiento",
};

const conditionalJump = (op: string): HelpEntry => {
  const [flag, value] = JUMP_FLAGS[op];
  return {
    kind: "code",
    title: `Saltar si ${flag} = ${value}`,
    syntax: "etiqueta",
    what: ops =>
      `Mira el flag ${flag}. Si vale ${value} (${JUMP_MEANING[op]}), salta a ${arg(ops, 0, "etiqueta")}. Si no, sigue con la línea de abajo.`,
    changes: () => ["IP (solo si salta)"],
    flags: "Ninguno: solo los lee.",
    tip: "Va justo después de la instrucción que deja el flag listo (CMP, SUB, DEC…).",
  };
};

const interrupt: HelpEntry = {
  kind: "io",
  title: "Interrupción por software",
  syntax: "6 (leer tecla) o 7 (mostrar texto)",
  what: ops => {
    const n = (ops[0] ?? "").replace(/h$/i, "");
    if (n === "6")
      return "Pide al sistema que lea una tecla: espera a que toques una y guarda su código ASCII en la celda a la que apunta `BL`.";
    if (n === "7")
      return "Pide al sistema que muestre texto en la pantalla: tantos caracteres como diga `AL`, empezando por la celda a la que apunta `BL`.";
    return `Guarda Flags y la dirección de retorno en la pila, pone I = 0 y salta a la rutina cuya dirección está en la celda ${arg(ops, 0, "N")} del vector de interrupciones.`;
  },
  changes: ops => {
    const n = (ops[0] ?? "").replace(/h$/i, "");
    if (n === "6") return ["Memoria en [BL]"];
    if (n === "7") return ["Pantalla"];
    return ["SP", "Pila", "IP", "Flags (I)"];
  },
  flags: "Durante la rutina I = 0. Al volver (IRET) los flags quedan como estaban.",
  tip: "Como toda interrupción, guarda Flags e IP en la pila, ejecuta la rutina y vuelve con IRET.",
};

export const CONTROL_ENTRIES: Record<string, HelpEntry> = {
  JMP: {
    kind: "code",
    title: "Saltar siempre",
    syntax: "etiqueta",
    what: ops => `Sigue ejecutando en ${arg(ops, 0, "etiqueta")}: copia esa dirección en IP.`,
    changes: () => ["IP"],
    flags: "Ninguno.",
  },
  ...Object.fromEntries(Object.keys(JUMP_FLAGS).map(op => [op, conditionalJump(op)])),
  CALL: {
    kind: "stack",
    title: "Llamar a una subrutina",
    syntax: "etiqueta",
    what: ops =>
      `Guarda en la pila la dirección de la instrucción siguiente (para poder volver) y salta a ${arg(ops, 0, "etiqueta")}.`,
    changes: () => ["SP", "Pila", "IP"],
    flags: "Ninguno.",
    tip: "La subrutina termina con RET, que vuelve a la línea de abajo del CALL.",
  },
  RET: {
    kind: "stack",
    title: "Volver de una subrutina",
    syntax: "(sin operandos)",
    what: () =>
      "Saca de la pila la dirección que guardó CALL, la copia en IP y suma 1 a SP: el programa sigue en la línea de abajo del CALL.",
    changes: () => ["IP", "SP"],
    flags: "Ninguno.",
    tip: "Si la subrutina hizo PUSH, tiene que hacer POP antes de RET, o vuelve a cualquier lado.",
  },
  INT: interrupt,
  IRET: {
    kind: "io",
    title: "Volver de una interrupción",
    syntax: "(sin operandos)",
    what: () =>
      "Saca de la pila la dirección de retorno (a IP) y después los flags, en ese orden. El programa sigue donde estaba, con los flags como antes de la interrupción.",
    changes: () => ["IP", "Flags", "SP"],
    flags: "Vuelven a los valores guardados (I queda en 1 otra vez).",
    tip: "Antes de IRET, una rutina del PIC tiene que avisar el fin con MOV AL, 20h y OUT 20h, AL.",
  },
  CLI: {
    kind: "code",
    title: "Bloquear interrupciones",
    syntax: "(sin operandos)",
    what: () =>
      "Pone el flag I en 0: la CPU no atiende interrupciones del PIC hasta que haya un STI.",
    changes: () => ["Flags (I)"],
    flags: "Solo I, que queda en 0.",
    tip: "Se usa mientras se configura el PIC, para que no llegue una interrupción a mitad de camino.",
  },
  STI: {
    kind: "code",
    title: "Permitir interrupciones",
    syntax: "(sin operandos)",
    what: () => "Pone el flag I en 1: la CPU vuelve a atender las interrupciones del PIC.",
    changes: () => ["Flags (I)"],
    flags: "Solo I, que queda en 1.",
  },
  NOP: {
    kind: "code",
    title: "No hacer nada",
    syntax: "(sin operandos)",
    what: () => "No cambia nada: la CPU solo hace la búsqueda y pasa a la instrucción siguiente.",
    changes: () => ["Solo IP, que avanza"],
    flags: "Ninguno.",
  },
  HLT: {
    kind: "code",
    title: "Detener la CPU",
    syntax: "(sin operandos)",
    what: () => "Detiene la CPU: no busca más instrucciones. Va al final del programa.",
    changes: () => ["Nada: la CPU se detiene"],
    flags: "Ninguno.",
    tip: "Si el programa no tiene HLT, la CPU sigue leyendo la memoria como si fueran instrucciones.",
  },
  PUSH: {
    kind: "stack",
    title: "Guardar en la pila",
    syntax: "registro",
    what: ops =>
      `Resta 1 a SP y guarda ${arg(ops, 0, "registro")} en la celda a la que apunta SP (la cima de la pila). El registro no cambia.`,
    changes: () => ["SP", "Pila"],
    flags: "Ninguno.",
    tip: "Lo último que guardás es lo primero que sacás con POP.",
  },
  POP: {
    kind: "stack",
    title: "Sacar de la pila",
    syntax: "registro",
    what: ops =>
      `Copia en ${arg(ops, 0, "registro")} el valor de la cima de la pila (la celda a la que apunta SP) y suma 1 a SP.`,
    changes: ops => [plain(ops, 0, "registro"), "SP"],
    flags: "Ninguno.",
    tip: "Los POP van en orden inverso a los PUSH.",
  },
  PUSHF: {
    kind: "stack",
    title: "Guardar los flags en la pila",
    syntax: "(sin operandos)",
    what: () => "Resta 1 a SP y guarda el registro de flags en la cima de la pila.",
    changes: () => ["SP", "Pila"],
    flags: "Ninguno (solo los copia).",
  },
  POPF: {
    kind: "stack",
    title: "Recuperar los flags de la pila",
    syntax: "(sin operandos)",
    what: () => "Copia la cima de la pila en el registro de flags y suma 1 a SP.",
    changes: () => ["Flags", "SP"],
    flags: "Todos: toman el valor guardado en la pila.",
  },
};
