import type { Mission } from "./types";

const first = (values: number[] | undefined) => values?.[0] ?? 0;

/**
 * Misiones de práctica, de la más fácil a la más difícil. Los nombres de las
 * variables de entrada van en mayúsculas (así las guarda el ensamblador). El
 * primer caso usa los mismos valores que el código inicial.
 */
export const missions: Mission[] = [
  {
    id: "suma",
    title: "Sumar dos números",
    level: "Primeros pasos",
    statement: "Dejá en AL la suma de A y B.",
    starter: `; Misión: dejá en AL la suma de A y B.
; Podés cambiar los valores de A y B para probar,
; pero no les cambies el nombre.
A DB 5
B DB 3

; Escribí tu programa acá:

HLT`,
    inputs: { A: 1, B: 1 },
    cases: [
      { A: [5], B: [3] },
      { A: [10], B: [20] },
      { A: [0], B: [7] },
      { A: [100], B: [27] },
    ],
    expected: d => ({ registers: { AL: first(d.A) + first(d.B) } }),
    hints: [
      "Primero copiá A en AL con MOV y después sumale B con ADD.",
      "MOV AL, A  y después  ADD AL, B.",
    ],
  },
  {
    id: "resta-memoria",
    title: "Guardar una resta",
    level: "Primeros pasos",
    statement: "Calculá A − B y guardá el resultado en la variable RES.",
    starter: `; Misión: guardá en RES el resultado de A - B.
A   DB 9
B   DB 4
RES DB 0

; Escribí tu programa acá:

HLT`,
    inputs: { A: 1, B: 1 },
    outputs: ["RES"],
    cases: [
      { A: [9], B: [4] },
      { A: [50], B: [8] },
      { A: [7], B: [7] },
      { A: [200], B: [55] },
    ],
    expected: d => ({ memory: { RES: first(d.A) - first(d.B) } }),
    hints: [
      "La resta se hace en un registro; después hay que copiar el resultado a la memoria.",
      "MOV AL, A · SUB AL, B · MOV RES, AL.",
    ],
  },
  {
    id: "doble",
    title: "El doble de un número",
    level: "Primeros pasos",
    statement: "Dejá en DL el doble de N.",
    starter: `; Misión: dejá en DL el doble de N.
N DB 6

; Escribí tu programa acá:

HLT`,
    inputs: { N: 1 },
    cases: [{ N: [6] }, { N: [0] }, { N: [25] }, { N: [100] }],
    expected: d => ({ registers: { DL: first(d.N) * 2 } }),
    hints: [
      "El doble de N es N + N. No hace falta multiplicar.",
      "Copiá N en DL y después sumale DL a sí mismo: ADD DL, DL.",
    ],
  },
  {
    id: "mayor",
    title: "El mayor de dos",
    level: "Decisiones",
    statement: "Guardá en MAX el mayor entre A y B (si son iguales, cualquiera de los dos).",
    starter: `; Misión: guardá en MAX el mayor entre A y B.
A   DB 3
B   DB 8
MAX DB 0

; Escribí tu programa acá:

HLT`,
    inputs: { A: 1, B: 1 },
    outputs: ["MAX"],
    cases: [
      { A: [3], B: [8] },
      { A: [8], B: [3] },
      { A: [5], B: [5] },
      { A: [200], B: [100] },
    ],
    expected: d => ({ memory: { MAX: Math.max(first(d.A), first(d.B)) } }),
    hints: [
      "Compará A con B usando CMP: el flag C se prende si A es menor que B.",
      "MOV AL, A · CMP AL, B · JC (salta si A < B) a una parte que copie B en AL. Al final, MOV MAX, AL.",
    ],
  },
  {
    id: "par",
    title: "¿Es par?",
    level: "Decisiones",
    statement: "Dejá en BL un 1 si N es par, o un 0 si es impar.",
    starter: `; Misión: dejá en BL un 1 si N es par, o un 0 si es impar.
N DB 4

; Escribí tu programa acá:

HLT`,
    inputs: { N: 1 },
    cases: [{ N: [4] }, { N: [7] }, { N: [0] }, { N: [255] }, { N: [128] }],
    expected: d => ({ registers: { BL: first(d.N) % 2 === 0 ? 1 : 0 } }),
    hints: [
      "Un número es par cuando su último bit (el de más a la derecha) es 0.",
      "AND con 1 deja solo el último bit: MOV AL, N · AND AL, 1 · JZ (salta si es par).",
    ],
  },
  {
    id: "contar-ceros",
    title: "Contar ceros",
    level: "Bucles y tablas",
    statement: "Contá cuántos 0 hay en TABLA (8 valores) y dejá la cantidad en CL.",
    starter: `; Misión: contá cuántos 0 hay en TABLA y dejá la cantidad en CL.
TABLA DB 0, 3, 0, 7, 1, 0, 9, 4

; Escribí tu programa acá:

HLT`,
    inputs: { TABLA: 8 },
    cases: [
      { TABLA: [0, 3, 0, 7, 1, 0, 9, 4] },
      { TABLA: [1, 2, 3, 4, 5, 6, 7, 8] },
      { TABLA: [0, 0, 0, 0, 0, 0, 0, 0] },
      { TABLA: [5, 0, 5, 0, 5, 0, 5, 0] },
      { TABLA: [9, 9, 9, 9, 9, 9, 9, 0] },
    ],
    expected: d => ({ registers: { CL: (d.TABLA ?? []).filter(v => v === 0).length } }),
    hints: [
      "Necesitás un registro que apunte a cada elemento (MOV BL, OFFSET TABLA) y otro que cuente cuántos recorriste.",
      "En cada vuelta: MOV AL, [BL] · CMP AL, 0 · si dio cero, INC CL · después INC BL. Cortá el bucle después de 8 vueltas.",
    ],
  },
  {
    id: "sumar-tabla",
    title: "Sumar una tabla",
    level: "Bucles y tablas",
    statement: "Sumá los 5 valores de TABLA y guardá el total en SUMA.",
    starter: `; Misión: sumá los 5 valores de TABLA y guardá el total en SUMA.
TABLA DB 2, 4, 6, 8, 10
SUMA  DB 0

; Escribí tu programa acá:

HLT`,
    inputs: { TABLA: 5 },
    outputs: ["SUMA"],
    cases: [
      { TABLA: [2, 4, 6, 8, 10] },
      { TABLA: [1, 1, 1, 1, 1] },
      { TABLA: [0, 0, 0, 0, 0] },
      { TABLA: [50, 40, 30, 20, 10] },
    ],
    expected: d => ({ memory: { SUMA: (d.TABLA ?? []).reduce((a, b) => a + b, 0) } }),
    hints: [
      "Usá un registro como acumulador que empiece en 0 y vaya sumando cada elemento.",
      "MOV BL, OFFSET TABLA para apuntar al primero; en cada vuelta ADD AL, [BL] e INC BL. Al final, MOV SUMA, AL.",
    ],
  },
  {
    id: "buscar",
    title: "Buscar un valor",
    level: "Bucles y tablas",
    statement: "Dejá en DL un 1 si el valor X está en TABLA (6 valores), o un 0 si no está.",
    starter: `; Misión: dejá en DL un 1 si X está en TABLA, o un 0 si no está.
X     DB 7
TABLA DB 3, 9, 7, 1, 4, 2

; Escribí tu programa acá:

HLT`,
    inputs: { X: 1, TABLA: 6 },
    cases: [
      { X: [7], TABLA: [3, 9, 7, 1, 4, 2] },
      { X: [5], TABLA: [3, 9, 7, 1, 4, 2] },
      { X: [3], TABLA: [3, 0, 0, 0, 0, 0] },
      { X: [8], TABLA: [1, 2, 3, 4, 5, 8] },
      { X: [0], TABLA: [6, 6, 6, 6, 6, 6] },
    ],
    expected: d => ({ registers: { DL: (d.TABLA ?? []).includes(first(d.X)) ? 1 : 0 } }),
    hints: [
      "Recorré la tabla comparando cada elemento con X. Si lo encontrás, ya podés terminar.",
      "Empezá con DL = 0. En cada vuelta: MOV AL, [BL] · CMP AL, X · JZ a una parte que haga MOV DL, 1 y termine.",
    ],
  },
];
