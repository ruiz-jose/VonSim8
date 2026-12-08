/**
 * Misiones: retos cortos con un objetivo. El alumno escribe el programa y el
 * simulador lo corre con varios juegos de datos para decir si cumple.
 */

/** Registros de 8 bits que una misión puede revisar. */
export type MissionRegister = "AL" | "BL" | "CL" | "DL";

/** Valores de entrada de un caso: nombre de variable → bytes. */
export type MissionData = Record<string, number[]>;

/** Lo que tiene que quedar al terminar el programa. */
export type MissionExpectation = {
  registers?: Partial<Record<MissionRegister, number>>;
  /** Variable → valor que tiene que quedar en su primer byte. */
  memory?: Record<string, number>;
};

export type MissionLevel = "Primeros pasos" | "Decisiones" | "Bucles y tablas";

export type Mission = {
  id: string;
  title: string;
  level: MissionLevel;
  /** Enunciado, en una o dos oraciones. */
  statement: string;
  /** Código inicial: declara las variables y deja lugar para el programa. */
  starter: string;
  /** Variables de entrada que el verificador cambia en cada caso, con su cantidad de bytes. */
  inputs: Record<string, number>;
  /** Variables donde el programa guarda resultados (tienen que existir). */
  outputs?: string[];
  /** Juegos de datos con los que se prueba el programa. */
  cases: MissionData[];
  /** Resultado esperado para un juego de datos. */
  expected(data: MissionData): MissionExpectation;
  /** Pistas, de la más general a la más concreta. */
  hints: string[];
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
};
