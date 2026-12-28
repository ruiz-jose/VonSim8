/**
 * Misiones: retos cortos con un objetivo. El alumno escribe el programa y el
 * simulador lo corre con varios juegos de datos para decir si cumple.
 */

/** Registros de 8 bits que una misión puede revisar. */
export type MissionRegister = "AL" | "BL" | "CL" | "DL";

/** Valores de entrada de un caso: nombre de variable → bytes. */
export type MissionData = Record<string, number[]>;

/** Flags que una misión puede revisar. */
export type MissionFlag = "Z" | "C" | "S" | "O";

/** Dibujo en la pantalla de píxeles: una fila por byte, de arriba hacia abajo. */
export type MissionPixels = {
  rows: number[];
  /** Color de cada fila (0 a 7). Sin esto, la misión acepta cualquier color. */
  colors?: number[];
  /** Color de la miniatura cuando la misión acepta cualquiera (si no, rojo). */
  tint?: number;
};

/** Byte de una instrucción que el alumno arma a mano, y qué son sus bits. */
export type MissionByte = {
  value: number;
  /** Partes del byte, de izquierda a derecha: nombre y cantidad de bits (suman 8). */
  parts: [name: string, bits: number][];
};

/** Lo que tiene que quedar al terminar el programa. */
export type MissionExpectation = {
  registers?: Partial<Record<MissionRegister, number>>;
  /** Variable → valor que tiene que quedar en su primer byte. */
  memory?: Record<string, number>;
  /** Valor que tiene que quedar en el puerto del semáforo (50h). */
  trafficLight?: number;
  /** Texto que tiene que quedar en la pantalla (INT 7). */
  screen?: string;
  /** Dibujo que tiene que quedar en la pantalla de píxeles (70h a 78h). */
  pixels?: MissionPixels;
  /** Dibujo libre: cuántas filas prendidas y cuántas filas distintas pide, como mínimo. */
  freeDrawing?: { rows: number; different: number };
  flags?: Partial<Record<MissionFlag, 0 | 1>>;
  /** Variable → byte armado a mano. Al fallar dice qué parte revisar, no el valor. */
  bytes?: Record<string, MissionByte>;
  /** Bytes que tiene que ocupar el programa en la memoria, sin contar los datos. */
  code?: number[];
  /** Variable → si el salto se cumple (1) o no (0). Al fallar dice cuántas acertó. */
  predictions?: Record<string, 0 | 1>;
};

/** De qué tipo es la misión. El tema en el que aparece está en learning/path/topics.ts. */
export type MissionLevel =
  | "registros"
  | "memoria"
  | "saltos"
  | "pila"
  | "interrupciones"
  | "errores"
  | "dibujo"
  | "binario"
  | "seguimiento";

export type Mission = {
  id: string;
  title: string;
  level: MissionLevel;
  /** Enunciado, en una o dos oraciones. */
  statement: string;
  /** Enunciado en NASM, si nombra algo propio de MASM (como OFFSET). */
  statementNasm?: string;
  /** Código inicial: declara las variables y deja lugar para el programa. */
  starter: string;
  /** Variables de entrada que el verificador cambia en cada caso, con su cantidad de bytes. */
  inputs: Record<string, number>;
  /** Variables donde el programa guarda resultados (tienen que existir). */
  outputs?: string[];
  /** Instrucciones que el programa tiene que usar (por ejemplo PUSH y POP en la pila). */
  requires?: string[];
  /** Solo se cambian los datos: las instrucciones tienen que quedar como en el código inicial. */
  keepCode?: boolean;
  /**
   * Se cumple completando la tabla de seguimiento del código inicial, no
   * escribiendo un programa. "sin-pasos" esconde la operación de cada paso.
   */
  trace?: "con-pasos" | "sin-pasos";
  /** Variables de entrada que son texto: se muestran entre comillas. */
  textInputs?: string[];
  /** Juegos de datos con los que se prueba el programa. */
  cases: MissionData[];
  /** Resultado esperado para un juego de datos. */
  expected(data: MissionData): MissionExpectation;
  /** Pistas, de la más general a la más concreta. */
  hints: string[];
  /**
   * Solo en las misiones «Encontrá el error»: el código inicial ya es un
   * programa completo, pero con un error. Acá va qué estaba mal y por qué; se
   * muestra recién al corregirlo.
   */
  bug?: string;
  /** Por qué funciona, para cerrar la idea al cumplir la misión. */
  explanation?: string;
};

/**
 * Resultado de verificar. Es un solo tipo (no una unión) porque la app compila
 * sin strictNullChecks y ahí `ok` no distingue los casos.
 */
export type MissionResult = {
  ok: boolean;
  /** Juegos de datos con los que el programa dio bien. */
  passed: number;
  total: number;
  /** Si falló: qué salió mal, en una oración. */
  message?: string;
  /** Si falló: datos con los que falló (null si no llegó a correr). */
  data?: MissionData | null;
  /** Si falló un dibujo: lo que se esperaba y lo que dibujó el programa. */
  drawing?: { expected: MissionPixels; got: MissionPixels };
};
