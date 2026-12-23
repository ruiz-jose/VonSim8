/**
 * Código fuente de las rutinas del sistema que se cargan en memoria cuando el
 * programa usa INT. La CPU las ensambla para ejecutarlas y la interfaz las
 * usa para mostrar el nombre de cada instrucción en la memoria.
 *
 * Los bytes que quedan en memoria se cargan en `memory.ts` y deben coincidir
 * con estas rutinas.
 */
export const systemRoutines = {
  // INT 6: lectura de teclado (C0h)
  6: `
    org 0C0h
    push AL
    wait_for_key:
    in AL, 32h
    cmp AL, 1
    jnz wait_for_key
    in AL, 30h
    mov [BL], AL
    pop AL
    iret
  `,
  // INT 7: escritura en pantalla (D0h), usando la memoria de video, que
  // empieza justo después de la rutina (E8h)
  7: `
    org 0D0h
    push DL
    push CL
    mov DL, 0E8h
    int7_loop:
    cmp AL, 0
    jz int7_end
    mov CL, [BL]
    push BL
    mov BL, DL
    mov [BL], CL
    pop BL
    add BL, 1
    add DL, 1
    sub AL, 1
    jmp int7_loop
    int7_end:
    pop CL
    pop DL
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
