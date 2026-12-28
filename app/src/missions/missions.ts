import type { Mission, MissionByte } from "./types";

const first = (values: number[] | undefined) => values?.[0] ?? 0;

/** Instrucción entre registros: `----RxRy`. */
const REGISTERS_FORMAT: MissionByte["parts"] = [
  ["los bits de operación", 4],
  ["los del destino", 2],
  ["los del origen", 2],
];

/**
 * Misiones de práctica, agrupadas por tipo (el orden en que se ven está en learning/path/topics.ts). Los nombres de las
 * variables de entrada van en mayúsculas (así las guarda el ensamblador). El
 * primer caso usa los mismos valores que el código inicial.
 */
export const missions: Mission[] = [
  {
    id: "seguimiento-inmediato",
    title: "El dato va en la instrucción",
    level: "seguimiento",
    trace: "con-pasos",
    statement:
      "Completá la tabla: anotá cómo quedan IP, MAR, MBR e IR después de cada paso del ciclo.",
    starter: `; Misión: seguí este programa paso a paso en la tabla.
MOV AL, 5
MOV BL, AL
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "La búsqueda es igual en todas las instrucciones: MAR recibe la dirección que tiene IP, MBR recibe el byte que hay en esa dirección, IP suma 1 e IR recibe lo que tiene MBR.",
      "Los números de la derecha son los bytes de cada instrucción. MOV AL, 5 ocupa dos celdas: el código y el dato.",
    ],
    explanation:
      "MOV AL, 5 lee dos bytes de la memoria y MOV BL, AL uno solo: por eso la segunda termina en menos pasos.",
  },
  {
    id: "seguimiento-directo",
    title: "Ir a buscar una variable",
    level: "seguimiento",
    trace: "con-pasos",
    statement:
      "Completá la tabla de un programa que lee una variable. Prestá atención a MAR: en la primera instrucción recibe tres direcciones distintas.",
    starter: `; Misión: seguí en la tabla cómo llega A hasta AL.
A DB 9

MOV AL, A
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "El segundo byte de la instrucción no es el dato: es la dirección de A.",
      "Cuando esa dirección pasa a MAR, buscá en la lista qué hay guardado en esa celda.",
    ],
    explanation:
      "La CPU va tres veces a la memoria: por el código, por la dirección de A y recién después por el dato.",
  },
  {
    id: "seguimiento-guardar",
    title: "Guardar en la memoria",
    level: "seguimiento",
    trace: "con-pasos",
    statement:
      "Completá la tabla de un programa que guarda un valor en RES. Fijate en qué momento cambia la memoria.",
    starter: `; Misión: seguí en la tabla cómo llega el 9 hasta RES.
RES DB 0

MOV AL, 9
MOV RES, AL
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "Para escribir, primero MAR tiene que tener la dirección de RES y MBR el dato.",
      "En el paso que escribe en la memoria no cambia ninguno de los cuatro registros.",
    ],
    explanation:
      "Todo lo que va a la memoria pasa por MBR, y MAR dice dónde se guarda. Al escribir cambia la celda, no los registros.",
  },
  {
    id: "seguimiento-indirecto",
    title: "La dirección está en BL",
    level: "seguimiento",
    trace: "con-pasos",
    statement: "Completá la tabla de un programa que usa BL como puntero para leer X.",
    starter: `; Misión: seguí en la tabla cómo se usa BL para leer X.
X DB 7

MOV BL, OFFSET X
MOV AL, [BL]
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "Después de la primera instrucción, BL tiene la dirección de X, no su valor.",
      "En MOV AL, [BL] la dirección no se lee de la memoria: pasa directo de BL a MAR.",
    ],
    explanation:
      "Como la dirección ya está en BL, MOV AL, [BL] ocupa un solo byte y va dos veces a la memoria en lugar de tres.",
  },
  {
    id: "seguimiento-salto",
    title: "El salto cambia IP",
    level: "seguimiento",
    trace: "con-pasos",
    statement:
      "Completá la tabla de un programa con un salto condicional y descubrí qué instrucción no se ejecuta.",
    starter: `; Misión: seguí en la tabla qué pasa con IP en el salto.
      MOV AL, 5
      CMP AL, 5
      JZ Fin
      MOV AL, 1
Fin:  HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "CMP resta sin guardar el resultado: solo cambia los flags.",
      "El segundo byte de JZ es la dirección de Fin. Si el salto se cumple, esa dirección pasa a IP.",
    ],
    explanation:
      "Saltar es solo cambiar IP. La búsqueda siguiente usa esa dirección, por eso MOV AL, 1 nunca se ejecuta.",
  },
  {
    id: "seguimiento-sin-pasos",
    title: "Sin ver los pasos",
    level: "seguimiento",
    trace: "sin-pasos",
    statement:
      "Completá la tabla sin que el simulador te diga qué hace la CPU en cada paso. Si te equivocás, te lo muestra.",
    starter: `; Misión: completá la tabla sin ver la operación de cada paso.
A DB 6
B DB 3

MOV AL, A
ADD AL, B
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({}),
    hints: [
      "Los tres primeros pasos de cada instrucción son siempre los mismos: es la búsqueda.",
      "MOV AL, A y ADD AL, B tienen los mismos pasos: solo cambia lo que pasa en el último.",
    ],
    explanation:
      "Las dos instrucciones recorren el mismo camino hasta MBR. En el último paso, MOV copia y ADD usa la ALU.",
  },
  {
    id: "suma",
    title: "Sumar dos números",
    level: "registros",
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
    id: "doble",
    title: "El doble de un número",
    level: "registros",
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
    id: "copiar-registros",
    title: "Copiar en varios registros",
    level: "registros",
    statement: "Dejá N en AL, en BL y en CL, y dejá N + 1 en DL.",
    starter: `; Misión: dejá N en AL, BL y CL, y N + 1 en DL.
N DB 7

; Escribí tu programa acá:

HLT`,
    inputs: { N: 1 },
    cases: [{ N: [7] }, { N: [0] }, { N: [41] }, { N: [254] }],
    expected: d => ({
      registers: { AL: first(d.N), BL: first(d.N), CL: first(d.N), DL: first(d.N) + 1 },
    }),
    hints: [
      "MOV también copia de un registro a otro: una vez que N está en AL, podés copiar AL en los demás.",
      "MOV AL, N · MOV BL, AL · MOV CL, AL · MOV DL, AL · INC DL.",
    ],
  },
  {
    id: "resta-memoria",
    title: "Guardar una resta",
    level: "memoria",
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
    id: "intercambiar",
    title: "Intercambiar dos variables",
    level: "memoria",
    statement:
      "Intercambiá los valores de X e Y en la memoria: X tiene que quedar con el valor de Y, e Y con el de X.",
    starter: `; Misión: intercambiá los valores de X e Y.
X DB 4
Y DB 9

; Escribí tu programa acá:

HLT`,
    inputs: { X: 1, Y: 1 },
    cases: [
      { X: [4], Y: [9] },
      { X: [100], Y: [1] },
      { X: [5], Y: [5] },
      { X: [0], Y: [255] },
    ],
    expected: d => ({ memory: { X: first(d.Y), Y: first(d.X) } }),
    hints: [
      "No se puede copiar de memoria a memoria en un solo MOV: pasá los valores por dos registros.",
      "MOV AL, X · MOV BL, Y · MOV X, BL · MOV Y, AL.",
    ],
  },
  {
    id: "tercero",
    title: "El tercer elemento",
    level: "memoria",
    statement: "Copiá en RES el tercer valor de TABLA, usando OFFSET y [BL].",
    statementNasm: "Copiá en RES el tercer valor de TABLA, usando la dirección de TABLA y [BL].",
    starter: `; Misión: copiá en RES el tercer valor de TABLA.
; Usá OFFSET TABLA para saber dónde empieza la tabla.
TABLA DB 10, 20, 30, 40
RES   DB 0

; Escribí tu programa acá:

HLT`,
    inputs: { TABLA: 4 },
    outputs: ["RES"],
    cases: [
      { TABLA: [10, 20, 30, 40] },
      { TABLA: [1, 2, 3, 4] },
      { TABLA: [9, 9, 0, 9] },
      { TABLA: [200, 150, 100, 50] },
    ],
    expected: d => ({ memory: { RES: d.TABLA?.[2] ?? 0 } }),
    hints: [
      "OFFSET TABLA es la dirección del primer valor. El tercero está dos celdas más adelante.",
      "MOV BL, OFFSET TABLA · ADD BL, 2 · MOV AL, [BL] · MOV RES, AL.",
    ],
  },
  // Binario: formato de las instrucciones, flags y saltos. Solo instrucciones
  // principales (sin lógicas, INC ni DEC). Al fallar no se muestra la respuesta.
  {
    id: "binario-registros",
    title: "Un byte por instrucción",
    level: "binario",
    statement:
      "Armá el byte de dos instrucciones entre registros: MOV CL, BL en BYTE1 y ADD AL, DL en BYTE2.",
    starter: `; Misión: escribí el código binario de cada instrucción.
; Formato: 4 bits de operación, 2 de destino y 2 de origen.
; Operación entre registros: MOV = 0000, ADD = 0011
; Registros: AL = 00, BL = 01, CL = 10, DL = 11

BYTE1 DB 11111111b   ; MOV CL, BL
BYTE2 DB 11111111b   ; ADD AL, DL
HLT`,
    inputs: {},
    outputs: ["BYTE1", "BYTE2"],
    cases: [{}],
    expected: () => ({
      bytes: {
        BYTE1: { value: 0b0000_1001, parts: REGISTERS_FORMAT },
        BYTE2: { value: 0b0011_0011, parts: REGISTERS_FORMAT },
      },
    }),
    hints: [
      "El destino es el primer registro que se escribe y el origen, el segundo. En MOV CL, BL el destino es CL.",
      "MOV CL, BL: 0000 de MOV, 10 de CL y 01 de BL. Juntalos y hacé lo mismo con la otra.",
    ],
    explanation:
      "MOV CL, BL es 0000 1001 (09h) y ADD AL, DL es 0011 0011 (33h). Escribilas en un programa y buscá esos bytes en la memoria.",
  },
  {
    id: "binario-inmediato",
    title: "El dato va aparte",
    level: "binario",
    statement: "MOV DL, 9 ocupa dos bytes: la instrucción y el dato. Armalos en BYTE1 y BYTE2.",
    starter: `; Misión: escribí los dos bytes de MOV DL, 9
; Primer byte: 4 bits de operación, 2 de registro y 2 de modo.
; MOV con un dato: operación = 0001, modo = 10
; Registros: AL = 00, BL = 01, CL = 10, DL = 11
; Segundo byte: el dato, en 8 bits.

BYTE1 DB 11100001b
BYTE2 DB 00000000b
HLT`,
    inputs: {},
    outputs: ["BYTE1", "BYTE2"],
    cases: [{}],
    expected: () => ({
      bytes: {
        BYTE1: {
          value: 0b0001_1110,
          parts: [
            ["los bits de operación", 4],
            ["los del registro", 2],
            ["los del modo", 2],
          ],
        },
        BYTE2: { value: 9, parts: [["el dato: es el 9 en binario", 8]] },
      },
    }),
    hints: [
      "El primer byte lleva, en orden, 0001, el código de DL y 10.",
      "9 es 8 + 1: en el segundo byte van prendidos esos dos bits.",
    ],
    explanation:
      "Son 1Eh y 09h. El dato necesita su propio byte, por eso la CPU lee la memoria dos veces para buscar esta instrucción.",
  },
  {
    id: "binario-detective",
    title: "¿Qué programa es?",
    level: "binario",
    statement:
      "En la memoria hay 6 bytes: 1Ah, 0Ch, 16h, 05h, 61h y D0h. Descubrí las cuatro instrucciones y escribilas.",
    starter: `; Misión: escribí el programa que ocupa estos 6 bytes.
; 0001 1010   0000 1100
; 0001 0110   0000 0101
; 0110 0001
; 1101 0000   (es HLT)
;
; Entre registros:  0000 = MOV, 0011 = ADD, 0110 = SUB
; Registro y dato:  0001 = MOV, 0100 = ADD, 0111 = SUB (termina en 10)
; Registros: AL = 00, BL = 01, CL = 10, DL = 11

HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({ code: [0x1a, 0x0c, 0x16, 0x05, 0x61, 0xd0] }),
    hints: [
      "Los primeros 4 bits dicen la operación. Si es registro y dato, el byte que sigue es el dato.",
      "0001 10 10 es MOV, CL y modo dato: con 0000 1100, que es 12, queda MOV CL, 12.",
    ],
    explanation:
      "Eso mismo hace la CPU: lee un byte, mira la operación y así sabe si tiene que buscar otro más.",
  },
  {
    id: "binario-cero",
    title: "La suma que da cero",
    level: "binario",
    statement:
      "Cambiá solo el valor de B para que, después de sumar, los flags Z y C queden los dos en 1.",
    starter: `; Misión: elegí B para que terminen Z = 1 y C = 1.
; No cambies A ni las instrucciones.
A DB 200
B DB 10

MOV AL, A
ADD AL, B
HLT`,
    inputs: { A: 1 },
    outputs: ["B"],
    keepCode: true,
    cases: [{ A: [200] }],
    expected: () => ({ flags: { Z: 1, C: 1 } }),
    hints: [
      "Z se prende si AL queda en 0. C se prende si la suma no entra en 8 bits, o sea si pasa de 255.",
      "Con 8 bits, 256 se guarda como 0. ¿Cuánto le falta a 200 para llegar a 256?",
    ],
    explanation:
      "200 + 56 = 256, que en binario es 1 0000 0000: necesita 9 bits. En AL quedan los 8 ceros (Z = 1) y el 1 que sobra va al flag C.",
  },
  {
    id: "binario-overflow",
    title: "Dos positivos dan negativo",
    level: "binario",
    statement:
      "Cambiá solo el valor de B para que la suma prenda los flags O y S, pero deje C en 0.",
    starter: `; Misión: elegí B para que terminen O = 1, S = 1 y C = 0.
; No cambies A ni las instrucciones.
A DB 100
B DB 5

MOV AL, A
ADD AL, B
HLT`,
    inputs: { A: 1 },
    outputs: ["B"],
    keepCode: true,
    cases: [{ A: [100] }],
    expected: () => ({ flags: { O: 1, S: 1, C: 0 } }),
    hints: [
      "Con signo, en 8 bits entran los números de -128 a 127. O se prende si el resultado se va de ese rango.",
      "Buscá un B positivo (hasta 127) para que 100 + B pase de 127.",
    ],
    explanation:
      "Con signo, el resultado pasa de 127 y no entra: el primer bit queda en 1 y se lee como negativo (O = 1 y S = 1). Sin signo no pasa de 255, por eso C = 0.",
  },
  {
    id: "binario-saltos",
    title: "¿Salta o no salta?",
    level: "binario",
    statement:
      "Sin ejecutar nada, decí si cada salto se cumple. Cambiá cada 9 por 1 si salta o por 0 si no salta.",
    starter: `; Misión: 1 = salta, 0 = no salta.
; JZ salta si Z = 1 y JNZ si Z = 0.
; JC salta si C = 1 y JNC si C = 0.

CASO1 DB 9   ; MOV AL, 5 · CMP AL, 5 · JZ
CASO2 DB 9   ; MOV AL, 3 · CMP AL, 8 · JC
CASO3 DB 9   ; MOV AL, 8 · CMP AL, 3 · JC
CASO4 DB 9   ; MOV AL, 7 · SUB AL, 7 · JNZ
CASO5 DB 9   ; MOV AL, 200 · ADD AL, 100 · JNC
HLT`,
    inputs: {},
    outputs: ["CASO1", "CASO2", "CASO3", "CASO4", "CASO5"],
    cases: [{}],
    expected: () => ({ predictions: { CASO1: 1, CASO2: 1, CASO3: 0, CASO4: 0, CASO5: 0 } }),
    hints: [
      "Primero calculá Z y C, y recién después mirá el salto. CMP resta sin guardar el resultado.",
      "En CMP y SUB, C se prende si el primero es menor que el segundo. En ADD, si la suma pasa de 255.",
    ],
    explanation:
      "CASO1: da 0, Z = 1. CASO2: 3 es menor que 8, C = 1. CASO3: 8 no es menor que 3, C = 0. CASO4: da 0, Z = 1 y JNZ no salta. CASO5: 300 no entra en 8 bits, C = 1 y JNC no salta.",
  },
  {
    id: "mayor",
    title: "El mayor de dos",
    level: "saltos",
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
    level: "saltos",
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
    level: "saltos",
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
    level: "saltos",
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
    level: "saltos",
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
  // Dibujo: la pantalla de píxeles (70h a 77h las filas, 78h el color). La
  // figura se ve en la tarjeta de la misión. Sin INC ni DEC.
  {
    id: "dibujo-puntas",
    title: "Las dos puntas",
    level: "dibujo",
    statement: "Prendé solo el primero y el último píxel de la fila de arriba.",
    starter: `; Misión: prendé las dos puntas de la fila de arriba.
; Cada bit es un píxel: 1 = prendido, 0 = apagado.

MOV AL, 00000000b   ; cambiá los bits
OUT 70h, AL         ; 70h es la fila de arriba
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({ pixels: { rows: [0b10000001, 0, 0, 0, 0, 0, 0, 0] } }),
    hints: [
      "El número tiene 8 bits y la fila, 8 píxeles, en el mismo orden: el bit de la izquierda es el píxel de la izquierda.",
      "Poné un 1 en el primer bit y otro en el último: 10000001b.",
    ],
    explanation: "Cada bit del byte prende un píxel. 10000001b es 81h, o 129 en decimal.",
  },
  {
    id: "dibujo-marciano",
    title: "Medio marciano",
    level: "dibujo",
    statement:
      "Al marciano le falta la mitad derecha. Completala: es igual a la izquierda, pero en espejo.",
    starter: `; Misión: completá los 4 bits de la derecha de cada fila.
marciano DB 00010000b
         DB 00110000b
         DB 01110000b
         DB 11010000b
         DB 11110000b
         DB 00100000b
         DB 01010000b
         DB 10100000b

        MOV AL, 2             ; color verde
        OUT 78h, AL
        MOV BL, OFFSET marciano
        MOV DL, 70h           ; la fila de arriba
fila:   MOV AL, [BL]          ; una fila del dibujo
        OUT DL, AL            ; la muestra
        ADD BL, 1
        ADD DL, 1
        CMP DL, 78h
        JNZ fila
        HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({
      pixels: { rows: [0x18, 0x3c, 0x7e, 0xdb, 0xff, 0x24, 0x5a, 0xa5], tint: 2 },
    }),
    hints: [
      "Mirá una fila por vez. En espejo, el último bit es igual al primero, el anteúltimo al segundo, y así.",
      "La primera fila, 0001, en espejo es 1000: queda 00011000b. La cuarta, 1101, en espejo es 1011.",
    ],
    explanation:
      "El dibujo son 8 bytes seguidos en la memoria. El bucle copia cada uno a su fila de la pantalla.",
  },
  {
    id: "dibujo-bandera",
    title: "La bandera",
    level: "dibujo",
    statement: "Cambiá los tres colores para que se vea la bandera: celeste, blanco y celeste.",
    starter: `; Misión: elegí el color de cada franja.
; El color se arma sumando luces: 1 = rojo, 2 = verde, 4 = azul.

MOV AL, 1           ; color de la franja de arriba
OUT 78h, AL
MOV AL, 11111111b
OUT 71h, AL
OUT 72h, AL

MOV AL, 1           ; color de la franja del medio
OUT 78h, AL
MOV AL, 11111111b
OUT 73h, AL
OUT 74h, AL

MOV AL, 1           ; color de la franja de abajo
OUT 78h, AL
MOV AL, 11111111b
OUT 75h, AL
OUT 76h, AL
HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({
      pixels: {
        rows: [0, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0],
        colors: [0, 6, 6, 7, 7, 6, 6, 0],
      },
    }),
    hints: [
      "Celeste es verde más azul. Blanco son las tres luces juntas.",
      "Celeste: 2 + 4 = 6. Blanco: 1 + 2 + 4 = 7.",
    ],
    explanation:
      "En el color también hay un bit por luz: 110b prende azul y verde (celeste), y 111b, las tres (blanco).",
  },
  {
    id: "dibujo-diagonal",
    title: "La diagonal",
    level: "dibujo",
    statement:
      "Este programa dibuja una columna. Agregá una instrucción para que cada fila tenga el píxel un lugar más a la izquierda que la anterior.",
    starter: `; Misión: convertí la columna en una diagonal.
        MOV AL, 00000001b     ; el píxel de la derecha
        MOV DL, 70h           ; la fila de arriba
fila:   OUT DL, AL

        ; Agregá acá una instrucción que cambie AL:

        ADD DL, 1             ; la fila siguiente
        CMP DL, 78h
        JNZ fila
        HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({ pixels: { rows: [1, 2, 4, 8, 16, 32, 64, 128] } }),
    hints: [
      "Mirá los números de cada fila: 1, 2, 4, 8… ¿Cómo se pasa de uno al siguiente?",
      "Cada número es el doble del anterior. Para duplicar AL, sumáselo a sí mismo: ADD AL, AL.",
    ],
    explanation:
      "En binario, el doble de un número es el mismo número corrido un lugar a la izquierda.",
  },
  {
    id: "dibujo-suma",
    title: "La suma en píxeles",
    level: "dibujo",
    statement:
      "Mostrá A en la fila de arriba (70h), B en la segunda (71h) y A + B en la tercera (72h).",
    starter: `; Misión: A en la fila 70h, B en la 71h y A + B en la 72h.
; Podés cambiar los valores de A y B para probar.
A DB 5
B DB 3

; Escribí tu programa acá:

HLT`,
    inputs: { A: 1, B: 1 },
    cases: [
      { A: [5], B: [3] },
      { A: [170], B: [85] },
      { A: [100], B: [27] },
      { A: [15], B: [1] },
    ],
    expected: d => {
      const [a, b] = [first(d.A), first(d.B)];
      return { pixels: { rows: [a, b, a + b, 0, 0, 0, 0, 0] } };
    },
    hints: [
      "OUT solo puede mandar AL: antes de cada OUT, poné en AL lo que va en esa fila.",
      "MOV AL, A · OUT 70h, AL · MOV AL, B · OUT 71h, AL · ADD AL, A · OUT 72h, AL.",
    ],
    explanation:
      "La tercera fila es la suma hecha bit a bit: donde se juntan dos píxeles prendidos, hay acarreo hacia la izquierda.",
  },
  {
    id: "dibujo-propio",
    title: "Tu propio dibujo",
    level: "dibujo",
    statement:
      "Dibujá lo que quieras cambiando los bits. Usá al menos 6 filas y después compartilo con un QR.",
    starter: `; Misión: hacé tu propio dibujo.
dibujo  DB 00000000b
        DB 00000000b
        DB 00000000b
        DB 00000000b
        DB 00000000b
        DB 00000000b
        DB 00000000b
        DB 00000000b

        MOV AL, 3             ; color, de 1 a 7
        OUT 78h, AL
        MOV BL, OFFSET dibujo
        MOV DL, 70h           ; la fila de arriba
fila:   MOV AL, [BL]          ; una fila del dibujo
        OUT DL, AL            ; la muestra
        ADD BL, 1
        ADD DL, 1
        CMP DL, 78h
        JNZ fila
        HLT`,
    inputs: {},
    cases: [{}],
    expected: () => ({ freeDrawing: { rows: 6, different: 3 } }),
    hints: [
      "Dibujalo antes en papel cuadriculado, en un cuadrado de 8 por 8: cada cuadradito pintado es un 1.",
      "Las figuras en espejo salen fáciles: una casa, un árbol, una cara, una flecha.",
    ],
    explanation:
      "Ejecutalo para verlo en la pantalla de píxeles. Al compartirlo, los demás reciben tu programa y lo pueden ejecutar.",
  },
  {
    id: "pila-intercambio",
    title: "Intercambiar con la pila",
    level: "pila",
    statement:
      "Cargá A en AL y B en BL, y después intercambialos usando PUSH y POP: AL tiene que terminar con B y BL con A.",
    starter: `; Misión: AL tiene que terminar con B y BL con A.
; Usá PUSH y POP para intercambiarlos (podés activar
; "Panel Pila" en Configuración para ver la pila dibujada).
A DB 1
B DB 2

; Escribí tu programa acá:
MOV AL, A
MOV BL, B

HLT`,
    inputs: { A: 1, B: 1 },
    requires: ["PUSH", "POP"],
    cases: [
      { A: [1], B: [2] },
      { A: [50], B: [7] },
      { A: [0], B: [255] },
    ],
    expected: d => ({ registers: { AL: first(d.B), BL: first(d.A) } }),
    hints: [
      "La pila devuelve los datos al revés de como entraron: el último que entra es el primero que sale.",
      "PUSH AL · PUSH BL · POP AL · POP BL.",
    ],
  },
  {
    id: "subrutina",
    title: "Una subrutina",
    level: "pila",
    statement:
      "Completá la subrutina DOBLE (duplica AL) y llamala con CALL para guardar el doble de A en RA y el doble de B en RB.",
    starter: `; Misión: RA = doble de A y RB = doble de B, usando la subrutina DOBLE.
A  DB 3
B  DB 10
RA DB 0
RB DB 0

; Escribí tu programa acá (llamá a DOBLE con CALL):

        HLT

; Subrutina: deja en AL el doble de AL.
DOBLE:  ; completá acá
        RET`,
    inputs: { A: 1, B: 1 },
    outputs: ["RA", "RB"],
    requires: ["CALL", "RET"],
    cases: [
      { A: [3], B: [10] },
      { A: [0], B: [1] },
      { A: [50], B: [25] },
      { A: [100], B: [7] },
    ],
    expected: d => ({ memory: { RA: first(d.A) * 2, RB: first(d.B) * 2 } }),
    hints: [
      "CALL guarda en la pila dónde volver y salta a DOBLE; RET vuelve justo después del CALL. Así podés usar la misma subrutina dos veces.",
      "En DOBLE: ADD AL, AL. En el programa: MOV AL, A · CALL DOBLE · MOV RA, AL, y lo mismo con B y RB.",
    ],
  },
  {
    id: "semaforo",
    title: "Semáforo de velocidad",
    level: "interrupciones",
    statement:
      "Si VEL es mayor que 60, encendé la luz roja del semáforo; si no, la verde. El semáforo está en el puerto 50h.",
    starter: `; Misión: si VEL > 60, luz roja; si no, luz verde.
; El semáforo está en el puerto 50h: bit 0 = rojo (1),
; bit 1 = amarillo (2), bit 2 = verde (4).
; Ejemplo: MOV AL, 4 · OUT 50h, AL enciende solo la verde.
VEL DB 80

; Escribí tu programa acá:

HLT`,
    inputs: { VEL: 1 },
    requires: ["OUT"],
    cases: [{ VEL: [80] }, { VEL: [30] }, { VEL: [60] }, { VEL: [61] }, { VEL: [200] }],
    expected: d => ({ trafficLight: first(d.VEL) > 60 ? 1 : 4 }),
    hints: [
      "Compará VEL con 60 y, según el resultado, mandá 1 (rojo) o 4 (verde) al puerto 50h con OUT.",
      "MOV AL, 60 · CMP AL, VEL · JC (salta si 60 < VEL) a la parte que pone la roja; si no, MOV AL, 4 · OUT 50h, AL.",
    ],
  },
  {
    id: "mensaje",
    title: "Un mensaje en pantalla",
    level: "interrupciones",
    statement: "Mostrá en la pantalla el texto de MSG (5 letras) usando INT 7.",
    starter: `; Misión: mostrá en pantalla el texto de MSG con INT 7.
; INT 7 muestra AL caracteres a partir de la dirección que hay en BL.
MSG DB "Hola!"

; Escribí tu programa acá:

HLT`,
    inputs: { MSG: 5 },
    textInputs: ["MSG"],
    requires: ["INT"],
    cases: [
      { MSG: [..."Hola!"].map(c => c.charCodeAt(0)) },
      { MSG: [..."Chau."].map(c => c.charCodeAt(0)) },
      { MSG: [..."12345"].map(c => c.charCodeAt(0)) },
    ],
    expected: d => ({ screen: String.fromCharCode(...(d.MSG ?? [])) }),
    hints: [
      "Antes de INT 7 hay que preparar dos registros: BL con dónde empieza el texto y AL con cuántos caracteres mostrar.",
      "MOV BL, OFFSET MSG · MOV AL, 5 · INT 7.",
    ],
  },
  {
    id: "propia-int",
    title: "Tu propia interrupción",
    level: "interrupciones",
    statement:
      "Escribí una rutina que deje en CL el doble de N, ponela en la entrada 3 del vector de interrupciones y ejecutala con INT 3.",
    starter: `; Misión: INT 3 tiene que dejar en CL el doble de N.
; La entrada 3 del vector (celda 03h) tiene que guardar la
; dirección de tu rutina. La rutina termina con IRET.
N DB 6

; Escribí tu programa acá:

        HLT

; Rutina que atiende la interrupción 3:
rutina: ; completá acá
        IRET`,
    inputs: { N: 1 },
    requires: ["INT", "IRET"],
    cases: [{ N: [6] }, { N: [0] }, { N: [21] }, { N: [120] }],
    expected: d => ({ registers: { CL: first(d.N) * 2 } }),
    hints: [
      'Primero guardá la dirección de la rutina en la celda 03h; recién después ejecutá INT 3. Mirá el ejemplo "Pila: INT e IRET".',
      "MOV BL, 3 · MOV [BL], rutina · INT 3. En la rutina: MOV CL, N · ADD CL, CL.",
    ],
  },
  // «Encontrá el error»: programas completos con un solo error. No usan INC ni
  // DEC, y todos se corrigen cambiando una palabra o dos líneas (se resuelven
  // desde el celular). El código inicial no lleva comentarios que lo delaten.
  {
    id: "error-suma",
    title: "La suma que no suma",
    level: "errores",
    statement:
      "Este programa tendría que dejar en AL la suma de A y B, pero AL termina valiendo B.",
    starter: `; Encontrá el error: AL tendría que terminar con A + B.
A DB 5
B DB 3

MOV AL, A
MOV AL, B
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
      "Ejecutalo paso a paso y mirá AL después de cada instrucción. ¿En cuál se pierde el valor de A?",
      "MOV reemplaza lo que había en el registro. ¿Qué instrucción suma?",
    ],
    bug: "El segundo MOV reemplazaba el valor de A en vez de sumarle B. Para sumar va ADD AL, B.",
  },
  {
    id: "error-resta",
    title: "El resultado perdido",
    level: "errores",
    statement:
      "Este programa tendría que guardar A − B en la variable RES, pero RES sigue valiendo 0.",
    starter: `; Encontrá el error: RES tendría que terminar con A - B.
A   DB 9
B   DB 4
RES DB 0

MOV AL, A
SUB AL, B
MOV AL, RES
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
      "La resta da bien. Mirá en la última instrucción MOV si la memoria se lee o se escribe.",
      "En MOV, el primer operando es el destino y el segundo es el origen.",
    ],
    bug: "Los operandos estaban al revés: el programa copiaba RES en AL y borraba el resultado. El destino va primero: MOV RES, AL.",
  },
  {
    id: "error-mayor",
    title: "El salto al revés",
    level: "errores",
    statement:
      "Este programa tendría que guardar en MAX el mayor entre A y B, pero guarda el menor.",
    starter: `; Encontrá el error: MAX tendría que terminar con el mayor.
A   DB 3
B   DB 8
MAX DB 0

        MOV AL, A
        CMP AL, B
        JNC EsB
        JMP Fin
EsB:    MOV AL, B
Fin:    MOV MAX, AL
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
      "Mirá el flag C después de CMP y fijate si el salto se cumple. ¿Tendría que saltar con esos valores?",
      "CMP AL, B prende el flag C cuando AL es menor que B. JNC salta cuando C está apagado.",
    ],
    bug: "El salto usaba la condición contraria. Hay que ir a EsB cuando A es menor que B, o sea con el flag C prendido: JC EsB.",
  },
  {
    id: "error-bucle",
    title: "El bucle que no termina",
    level: "errores",
    statement:
      "Este programa tendría que sumar los 4 valores de TABLA y guardar el total en SUMA, pero no termina nunca.",
    starter: `; Encontrá el error: SUMA tendría que terminar con el total.
TABLA DB 2, 4, 6, 8
SUMA  DB 0

        MOV AL, 0
        MOV BL, OFFSET TABLA
Inicio: MOV CL, 4
Bucle:  ADD AL, [BL]
        ADD BL, 1
        SUB CL, 1
        JNZ Inicio
        MOV SUMA, AL
        HLT`,
    inputs: { TABLA: 4 },
    outputs: ["SUMA"],
    cases: [
      { TABLA: [2, 4, 6, 8] },
      { TABLA: [1, 1, 1, 1] },
      { TABLA: [0, 0, 0, 0] },
      { TABLA: [50, 40, 30, 20] },
    ],
    expected: d => ({ memory: { SUMA: (d.TABLA ?? []).reduce((a, b) => a + b, 0) } }),
    hints: [
      "CL cuenta las vueltas que faltan. Ejecutá dos vueltas paso a paso y mirá cuánto vale CL en cada una.",
      "Al saltar a Inicio, CL vuelve a valer 4. ¿A qué etiqueta tendría que saltar?",
    ],
    bug: "JNZ volvía a Inicio, donde CL se carga otra vez con 4, así que nunca llegaba a 0. Tiene que volver a donde empieza la vuelta: JNZ Bucle.",
  },
  {
    id: "error-pila",
    title: "La pila desordenada",
    level: "errores",
    statement:
      "Este programa guarda A + B en TOTAL y usa la pila para que AL y BL recuperen sus valores. AL tendría que terminar con A y BL con B, pero terminan cambiados.",
    starter: `; Encontrá el error: al final, AL tendría que valer A y BL, B.
A     DB 1
B     DB 2
TOTAL DB 0

MOV AL, A
MOV BL, B
PUSH AL
PUSH BL
ADD AL, BL
MOV BL, OFFSET TOTAL
MOV [BL], AL
POP AL
POP BL
HLT`,
    inputs: { A: 1, B: 1 },
    outputs: ["TOTAL"],
    requires: ["PUSH", "POP"],
    cases: [
      { A: [1], B: [2] },
      { A: [50], B: [7] },
      { A: [0], B: [255] },
    ],
    expected: d => ({
      registers: { AL: first(d.A), BL: first(d.B) },
      memory: { TOTAL: first(d.A) + first(d.B) },
    }),
    hints: [
      "Mirá en qué orden entran los valores a la pila y en qué orden salen.",
      "El último que entra es el primero que sale. Si BL se guardó último, ¿cuál hay que sacar primero?",
    ],
    bug: "La pila devuelve primero lo último que se guardó. Como BL entró último, tiene que salir primero: POP BL y después POP AL.",
  },
  {
    id: "error-mensaje",
    title: "El mensaje que no aparece",
    level: "errores",
    statement:
      "Este programa tendría que mostrar en la pantalla el texto de MSG, pero no aparece ninguna de sus letras.",
    starter: `; Encontrá el error: la pantalla tendría que mostrar MSG.
; INT 7 muestra AL caracteres a partir de la dirección que hay en BL.
MSG DB "Hola!"

MOV BL, MSG
MOV AL, 5
INT 7
HLT`,
    inputs: { MSG: 5 },
    textInputs: ["MSG"],
    requires: ["INT"],
    cases: [
      { MSG: [..."Hola!"].map(c => c.charCodeAt(0)) },
      { MSG: [..."Chau."].map(c => c.charCodeAt(0)) },
      { MSG: [..."12345"].map(c => c.charCodeAt(0)) },
    ],
    expected: d => ({ screen: String.fromCharCode(...(d.MSG ?? [])) }),
    hints: [
      "Mirá cuánto vale BL antes de INT 7 y buscá esa celda en la memoria. ¿Está ahí el texto?",
      "BL quedó con la primera letra (48h es la H), no con el lugar donde está. ¿Cómo se escribe la dirección de una variable?",
    ],
    bug: "MOV BL, MSG copiaba la primera letra del texto, y INT 7 necesita la dirección donde empieza: MOV BL, OFFSET MSG.",
  },
];
