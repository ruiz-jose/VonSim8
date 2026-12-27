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
