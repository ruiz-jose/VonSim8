// Ejemplos de MUL y DIV: el resultado en dos registros y la excepción de
// división por cero (interrupción 0).
export const ejemplosMulDiv = [
  {
    nombre: "Multiplicar con MUL",
    filename: "multiplicar.asm",
    contenido: `; Ejemplo guiado: multiplicar con MUL
;
; En 8 bits, el producto de dos números puede necesitar 16 bits.
; MUL BL calcula AL × BL y guarda el resultado en DOS registros:
;   DL = parte alta    AL = parte baja    (se escribe DL:AL)
;
; Tocá «Instrucción» y mirá:
; - la tarjeta de la ALU: 20h × 10h = 0200h;
; - los registros: DL queda en 02h y AL en 00h. Si solo existiera AL,
;   el 2 se perdería;
; - el flag C en 1: avisa que el resultado no entró en AL.
; La segunda multiplicación (3 × 4 = 12) sí entra en AL: DL y C quedan en 0.

alta DB 0       ; acá se guarda la parte alta del primer producto
baja DB 0       ; y acá la parte baja

        MOV AL, 20h
        MOV BL, 10h
        MUL BL          ; DL:AL ← AL × BL = 0200h
        MOV alta, DL
        MOV baja, AL

        MOV AL, 3
        MOV CL, 4
        MUL CL          ; DL:AL ← 3 × 4 = 000Ch
        HLT`,
  },
  {
    nombre: "División por cero",
    filename: "division_por_cero.asm",
    contenido: `; Ejemplo guiado: DIV y la excepción de división por cero
;
; DIV BL divide AL ÷ BL: el cociente queda en AL y el resto en DL.
; Si BL vale 0 no se puede dividir: la CPU dispara una EXCEPCIÓN, la
; interrupción 0. Guarda FLAGS e IP en la pila, lee la celda 00h del
; vector de interrupciones y salta a la rutina que está ahí.
;
; Tocá «Instrucción» y mirá:
; - el primer DIV: 17 ÷ 5 = 3 y sobra 2 (AL = 3, DL = 2);
; - el segundo DIV: BL = 0. La tarjeta de la ALU dice "¡No se puede!" y el
;   panel "Ciclo de instrucción" muestra los pasos de la interrupción 0;
; - la CPU salta lejos, a 60h, donde está la rutina "atender_div_cero":
;   escribe el aviso en la pantalla y vuelve con IRET.

aviso DB "Error"

        MOV BL, 0
        MOV [BL], atender_div_cero  ; vector[0] = dirección de la rutina

        MOV AL, 17
        MOV BL, 5
        DIV BL              ; AL = 3 (cociente), DL = 2 (resto)

        MOV AL, 17
        MOV BL, 0
        DIV BL              ; ¡división por cero! → interrupción 0
        HLT                 ; acá vuelve IRET

; Rutina de tratamiento de la interrupción 0 (división por cero),
; lejos del programa principal: empieza en la dirección 60h
        ORG 60h
atender_div_cero:
        MOV BL, OFFSET aviso
        MOV AL, 5
        INT 7               ; mostrar "Error" en la pantalla
        IRET`,
  },
];
