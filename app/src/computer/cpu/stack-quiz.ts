/**
 * Preguntas de pila del modo práctica. Antes de una instrucción que usa la
 * pila o el vector de interrupciones (PUSH, POP, CALL, RET, INT, IRET), se
 * pregunta qué va a pasar. La respuesta se calcula con el estado actual, así
 * que se corrige al instante, sin esperar a que se ejecute.
 */

export type StackQuizState = {
  /** Mnemónico de la instrucción que está por ejecutarse. */
  mnemonic: string;
  /** Primer operando como texto (registro de PUSH/POP). */
  operand: string | null;
  ip: number;
  sp: number;
  /** Memoria completa (256 bytes). */
  memory: number[];
  /** Valores de AL, BL, CL y DL. */
  registers: Record<string, number>;
};

export type StackQuizOption = { text: string; correct: boolean };

export type StackQuiz = {
  prompt: string;
  options: StackQuizOption[];
  /** Explicación que se muestra después de responder. */
  explanation: string;
};

const hex = (n: number) => `${(n & 0xff).toString(16).toUpperCase().padStart(2, "0")}h`;
const BOTTOM = 0xff;

/** Orden fijo pero no siempre con la correcta primero. */
function rotate<T>(list: T[], by: number): T[] {
  const k = by % list.length;
  return [...list.slice(k), ...list.slice(0, k)];
}

export function buildStackQuiz(state: StackQuizState): StackQuiz | null {
  const { mnemonic, operand, ip, sp, memory, registers } = state;
  const at = (address: number) => memory[address & 0xff] ?? 0;
  const seed = ip;

  switch (mnemonic.toUpperCase()) {
    case "PUSH": {
      if (!operand) return null;
      return {
        prompt: `PUSH ${operand}: ¿cuánto va a valer SP y en qué celda se guarda ${operand}?`,
        options: rotate(
          [
            { text: `SP = ${hex(sp - 1)}, en la celda ${hex(sp - 1)}`, correct: true },
            { text: `SP = ${hex(sp + 1)}, en la celda ${hex(sp + 1)}`, correct: false },
            { text: `SP = ${hex(sp)}, en la celda ${hex(sp)}`, correct: false },
          ],
          seed,
        ),
        explanation: `La pila crece hacia abajo: PUSH primero baja SP (${hex(sp)} → ${hex(sp - 1)}) y después guarda ${operand} en esa celda.`,
      };
    }
    case "POP": {
      if (!operand || sp >= BOTTOM) return null;
      const below = sp + 1 < BOTTOM ? sp + 1 : sp - 1;
      return {
        prompt: `POP ${operand}: ¿qué valor va a recibir ${operand}?`,
        options: rotate(
          [
            { text: `${hex(at(sp))}, el del tope (celda ${hex(sp)})`, correct: true },
            { text: `${hex(at(below))}, el de la celda ${hex(below)}`, correct: false },
            { text: `${hex(registers[operand] ?? 0)}, ${operand} no cambia`, correct: false },
          ],
          seed,
        ),
        explanation: `POP lee la celda a la que apunta SP (el tope, ${hex(sp)}) y después sube SP a ${hex(sp + 1)}. El último dato que entró es el primero que sale.`,
      };
    }
    case "CALL": {
      const target = at(ip + 1);
      const ret = ip + 2;
      return {
        prompt: "CALL: ¿qué dirección va a guardar en la pila?",
        options: rotate(
          [
            { text: `${hex(ret)}, la instrucción que sigue al CALL`, correct: true },
            { text: `${hex(target)}, el comienzo de la subrutina`, correct: false },
            { text: `${hex(ip)}, la dirección del propio CALL`, correct: false },
          ],
          seed,
        ),
        explanation: `CALL guarda la dirección de retorno (${hex(ret)}, la instrucción que sigue) para que RET sepa adónde volver, y salta a ${hex(target)}.`,
      };
    }
    case "RET": {
      if (sp >= BOTTOM) return null;
      const below = sp + 1 < BOTTOM ? sp + 1 : sp - 1;
      return {
        prompt: "RET: ¿a qué dirección va a volver?",
        options: rotate(
          [
            { text: `${hex(at(sp))}, lo que está en el tope de la pila`, correct: true },
            { text: `${hex(ip + 1)}, la instrucción que sigue al RET`, correct: false },
            { text: `${hex(at(below))}, lo que está en la celda ${hex(below)}`, correct: false },
          ],
          seed,
        ),
        explanation: `RET saca el tope de la pila (celda ${hex(sp)}) y lo pone en IP. Por eso, si la subrutina hizo PUSH, tiene que hacer POP antes del RET.`,
      };
    }
    case "INT": {
      const n = at(ip + 1);
      return {
        prompt: `INT ${n}: ¿de dónde saca la CPU la dirección de la rutina?`,
        options: rotate(
          [
            {
              text: `De la entrada ${n} del vector (celda ${hex(n)}), que vale ${hex(at(n))}`,
              correct: true,
            },
            { text: `Del operando: salta directo a la dirección ${hex(n)}`, correct: false },
            { text: `Del tope de la pila (celda ${hex(sp)})`, correct: false },
          ],
          seed,
        ),
        explanation: `El número de interrupción indica una entrada del vector de interrupciones (celdas 00h a 07h). Esa entrada guarda la dirección de la rutina: ${hex(at(n))}. Antes de saltar, INT guarda FLAGS e IP en la pila.`,
      };
    }
    case "IRET": {
      if (sp >= BOTTOM - 1) return null;
      return {
        prompt: "IRET: ¿en qué orden saca los datos de la pila?",
        options: rotate(
          [
            { text: "Primero IP (está en el tope) y después FLAGS", correct: true },
            { text: "Primero FLAGS y después IP", correct: false },
            { text: "Solo IP, igual que RET", correct: false },
          ],
          seed,
        ),
        explanation:
          "La interrupción guardó FLAGS y después IP, así que IP quedó arriba. IRET los saca al revés: primero IP, después FLAGS.",
      };
    }
    default:
      return null;
  }
}
