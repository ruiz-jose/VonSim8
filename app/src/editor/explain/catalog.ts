import { CONTROL_ENTRIES } from "./catalog-control";
import { DATA_ENTRIES } from "./catalog-data";
import { arg, type HelpEntry, plain } from "./catalog-types";

const ALL_FLAGS = "Z, C, S y O, según el resultado.";

const binary = (
  title: string,
  doing: (a: string, b: string) => string,
  tip?: string,
  flags = ALL_FLAGS,
): HelpEntry => ({
  kind: "code",
  title,
  syntax: "destino, origen",
  what: ops => doing(arg(ops, 0, "destino"), arg(ops, 1, "origen")),
  changes: ops => [plain(ops, 0, "destino"), "Flags"],
  flags,
  tip,
});

const unary = (
  title: string,
  doing: (a: string) => string,
  flags: string,
  tip?: string,
): HelpEntry => ({
  kind: "code",
  title,
  syntax: "destino",
  what: ops => doing(arg(ops, 0, "destino")),
  changes: ops => [plain(ops, 0, "destino"), "Flags"],
  flags,
  tip,
});

const ALU_ENTRIES: Record<string, HelpEntry> = {
  MOV: {
    kind: "code",
    title: "Copiar un dato",
    syntax: "destino, origen",
    what: ops =>
      `Copia el valor de ${arg(ops, 1, "origen")} en ${arg(ops, 0, "destino")}. El origen queda igual: es una copia, no se mueve.`,
    changes: ops => [plain(ops, 0, "destino")],
    flags: "Ninguno.",
    tip: "Los dos operandos no pueden ser memoria a la vez: pasá el dato por un registro.",
  },
  ADD: binary("Sumar", (a, b) => `Suma ${a} + ${b} y guarda el resultado en ${a}. ${b} no cambia.`),
  ADC: binary(
    "Sumar con acarreo",
    (a, b) =>
      `Suma ${a} + ${b} + C (el acarreo que dejó la suma anterior) y guarda el resultado en ${a}.`,
    "Sirve para sumar números de más de 8 bits: primero ADD con la parte baja, después ADC con la alta.",
  ),
  SUB: binary(
    "Restar",
    (a, b) => `Calcula ${a} − ${b} y guarda el resultado en ${a}. ${b} no cambia.`,
  ),
  SBB: binary(
    "Restar con préstamo",
    (a, b) =>
      `Calcula ${a} − ${b} − C (el préstamo que dejó la resta anterior) y guarda el resultado en ${a}.`,
  ),
  CMP: {
    kind: "code",
    title: "Comparar",
    syntax: "destino, origen",
    what: ops =>
      `Resta ${arg(ops, 0, "destino")} − ${arg(ops, 1, "origen")} solo para actualizar los flags: no guarda el resultado, los dos quedan igual.`,
    changes: () => ["Flags"],
    flags: ALL_FLAGS,
    tip: "Después va un salto: JZ si son iguales, JC si el primero es menor, JNC si es mayor o igual.",
  },
  INC: unary("Sumar 1", a => `Suma 1 a ${a}.`, "Z, S y O. C no cambia."),
  DEC: unary(
    "Restar 1",
    a => `Resta 1 a ${a}.`,
    "Z, S y O. C no cambia.",
    "Muy usada para contar vueltas de un bucle hacia atrás, junto con JNZ.",
  ),
  NEG: unary(
    "Cambiar el signo",
    a => `Reemplaza ${a} por su opuesto (complemento a 2): 5 pasa a ser −5, que en 8 bits es FBh.`,
    "Z, C, S y O. C queda en 1 salvo que el valor sea 0.",
  ),
  NOT: unary(
    "Invertir los bits",
    a => `Invierte cada bit de ${a}: los 0 pasan a 1 y los 1 pasan a 0 (complemento a 1).`,
    "Z y S según el resultado. C y O quedan en 0.",
  ),
  MUL: {
    kind: "code",
    title: "Multiplicar",
    syntax: "registro (AL, BL, CL o DL)",
    what: ops =>
      `Multiplica \`AL\` × ${arg(ops, 0, "registro")}. El producto puede ocupar hasta 16 bits y no entra en un solo registro: la parte alta queda en \`DL\` y la baja en \`AL\` (\`DL:AL\`). Por ejemplo, 20h × 10h = 0200h deja DL = 02h y AL = 00h.`,
    changes: () => ["AL", "DL", "Flags"],
    flags:
      "C y O quedan en 1 si DL no es 0 (el resultado no entró en AL); si no, en 0. Z y S no cambian.",
    tip: "AL y DL se usan siempre, aunque no se escriban: si DL tenía un dato, MUL lo pisa.",
  },
  DIV: {
    kind: "code",
    title: "Dividir",
    syntax: "registro (AL, BL, CL o DL)",
    what: ops =>
      `Divide \`AL\` ÷ ${arg(ops, 0, "registro")}: el cociente queda en \`AL\` y el resto en \`DL\`. Por ejemplo, 17 ÷ 5 deja AL = 3 y DL = 2. Si ${arg(ops, 0, "registro")} vale 0 no se puede dividir: la CPU dispara la excepción de división por cero, que es la interrupción 0.`,
    changes: () => ["AL", "DL"],
    flags: "Ninguno. Si divide por cero, I queda en 0 al entrar a la rutina de la interrupción 0.",
    tip: "La rutina de la interrupción 0 es la que tiene la dirección guardada en la celda 00h del vector de interrupciones. Termina con IRET.",
  },
  AND: binary(
    "Y lógico bit a bit",
    (a, b) =>
      `Compara ${a} y ${b} bit a bit: cada bit queda en 1 solo si está en 1 en los dos. Guarda el resultado en ${a}.`,
    "Sirve para apagar bits o para averiguar si un bit está prendido (máscara).",
    "Z y S según el resultado. C y O quedan en 0.",
  ),
  OR: binary(
    "O lógico bit a bit",
    (a, b) =>
      `Compara ${a} y ${b} bit a bit: cada bit queda en 1 si está en 1 en alguno de los dos. Guarda el resultado en ${a}.`,
    "Sirve para prender bits sin tocar los demás.",
    "Z y S según el resultado. C y O quedan en 0.",
  ),
  XOR: binary(
    "O exclusivo bit a bit",
    (a, b) =>
      `Compara ${a} y ${b} bit a bit: cada bit queda en 1 si los dos bits son distintos. Guarda el resultado en ${a}.`,
    "Sirve para invertir los bits que elijas. XOR AL, AL deja AL en 0.",
    "Z y S según el resultado. C y O quedan en 0.",
  ),
};

export const CATALOG: Record<string, HelpEntry> = {
  ...ALU_ENTRIES,
  ...CONTROL_ENTRIES,
  ...DATA_ENTRIES,
};
