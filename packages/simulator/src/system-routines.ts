/**
 * Código fuente de las rutinas del sistema que se cargan en memoria cuando el
 * programa usa INT. La CPU las ensambla para ejecutarlas y la interfaz las
 * usa para mostrar el nombre de cada instrucción en la memoria.
 *
 * Los bytes que quedan en memoria se cargan en `memory.ts` y deben coincidir
 * con estas rutinas.
 */
export const systemRoutines = {
  // INT 5: termina el programa (B0h)
  5: `
    org 0B0h
    hlt
  `,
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
  // INT 7: escritura en pantalla (D0h), usando la memoria de video (E5h)
  7: `
    org 0D0h
    push DL
    push CL
    mov DL, 0E5h
    int7_loop:
    cmp AL, 0
    jz int7_end
    mov CL, [BL]
    push BL
    mov BL, DL
    mov [BL], CL
    pop BL
    inc BL
    inc DL
    dec AL
    jmp int7_loop
    int7_end:
    pop CL
    pop DL
    iret
  `,
} as const;
