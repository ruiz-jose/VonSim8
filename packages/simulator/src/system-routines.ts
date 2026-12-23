/**
 * Código fuente de las rutinas del sistema que se cargan en memoria cuando el
 * programa usa INT. La CPU las ensambla para ejecutarlas y la interfaz las
 * usa para mostrar el nombre de cada instrucción en la memoria.
 *
 * Los bytes que quedan en memoria se cargan en `memory.ts` y deben coincidir
 * con estas rutinas.
 */
export const systemRoutines = {
  // INT 6: lectura de teclado (C0h). Toma la tecla del puerto del teclado (53h),
  // que hace esperar a la CPU hasta que haya una, y la guarda donde apunta BL.
  6: `
    org 0C0h
    push AL
    in AL, 53h
    mov [BL], AL
    pop AL
    iret
  `,
  // INT 7: escritura en pantalla (D0h). Lee los caracteres de la memoria y se
  // los envía de a uno al módulo de la pantalla (puerto 52h). Al volver, BL
  // apunta al carácter que sigue al último y AL queda en 0.
  7: `
    org 0D0h
    push CL
    mov CL, AL
    int7_loop:
    cmp CL, 0
    jz int7_end
    mov AL, [BL]
    out 52h, AL
    add BL, 1
    sub CL, 1
    jmp int7_loop
    int7_end:
    mov AL, CL
    pop CL
    iret
  `,
} as const;

export type SystemRoutineNumber = keyof typeof systemRoutines;

/**
 * Rutinas del sistema que llama un programa ya ensamblado. Solo esas se cargan
 * en memoria y en el vector de interrupciones: un programa que lee el teclado
 * con INT 6 no lleva la rutina de pantalla, y viceversa.
 */
export function usedSystemRoutines(
  instructions: readonly { instruction: string }[],
): SystemRoutineNumber[] {
  const calls = new Set(
    instructions
      .filter(statement => statement.instruction === "INT")
      .map(statement => Number((statement as { value?: unknown }).value)),
  );
  return ([6, 7] as const).filter(int => calls.has(int));
}
