// Ejemplos guiados de la pila y las interrupciones. Se recorren con F8
// (instrucción) mirando el panel "Pila" (se activa en Configuración) y la última fila de la memoria.
export const ejemplosPila = [
  {
    nombre: "Pila: PUSH y POP",
    filename: "pila_push_pop.asm",
    contenido: `; Ejemplo guiado: la pila con PUSH y POP
;
; Cómo usarlo: tocá «Instrucción» para avanzar de a una y mirá
; la última fila de la memoria. Para ver la pila dibujada, activá
; "Panel Pila" en Configuración (menú de arriba).
;
; - SP empieza en FFh, el fondo de la pila (esa celda nunca se escribe).
; - PUSH: SP baja una posición y el registro se guarda en la celda de SP.
; - POP: se lee la celda de SP y SP sube una posición.
; - El último dato que entra es el primero que sale (LIFO).

MOV AL, 1
MOV BL, 2

PUSH AL     ; SP = FEh, la pila guarda una copia de AL (01)
PUSH BL     ; SP = FDh, la copia de BL (02) queda arriba

; Ahora sacamos los datos: salen en orden inverso al que entraron.
POP AL      ; AL recibe 02 (el último que entró): ¡los valores se intercambian!
POP BL      ; BL recibe 01 y la pila vuelve a quedar vacía (SP = FFh)

HLT`,
  },
  {
    nombre: "Pila: CALL y RET",
    filename: "pila_call_ret.asm",
    contenido: `; Ejemplo guiado: subrutinas con CALL y RET
;
; Tocá «Instrucción» y mirá la última fila de la memoria. Para ver la pila dibujada,
; activá "Panel Pila" en Configuración (menú de arriba).
;
; - CALL guarda en la pila la dirección de retorno (la instrucción que
;   sigue al CALL) y salta a la subrutina.
; - RET saca esa dirección de la pila y la pone en IP: el programa
;   sigue justo después del CALL.
; - Si la subrutina usa PUSH, tiene que hacer POP antes del RET:
;   si no, RET sacaría un dato en lugar de la dirección de retorno.

resultado DB 0

        MOV AL, 3
        CALL doble      ; la pila guarda "retorno a ..." (en la celda de SP)
        MOV resultado, AL
        HLT

; Subrutina: duplica AL usando BL, sin perder el valor de BL
doble:  PUSH BL         ; guardar BL encima de la dirección de retorno
        MOV BL, AL
        ADD AL, BL
        POP BL          ; restaurar BL: ahora el tope es otra vez el retorno
        RET             ; IP recupera la dirección de retorno`,
  },
  {
    nombre: "Pila: INT e IRET (vector de interrupciones)",
    filename: "pila_int_iret.asm",
    contenido: `; Ejemplo guiado: una interrupción por software con INT e IRET
;
; El vector de interrupciones ocupa las celdas 00h a 07h de la memoria.
; La entrada n guarda la DIRECCIÓN de la rutina que atiende la interrupción n.
;
; Tocá «Instrucción» y mirá:
; - la celda 02h de la memoria: el programa guarda ahí la dirección de "atender";
; - el panel "Ciclo de instrucción" durante INT 2: guarda FLAGS e IP en la
;   pila, lee la entrada 2 del vector (se ilumina con "→IP") y salta a la rutina;
; - la última fila de la memoria: IRET saca IP y FLAGS de la pila en orden
;   inverso y el programa vuelve. Para ver la pila dibujada, activá
;   "Panel Pila" en Configuración (menú de arriba).

ID EQU 2                ; número de interrupción que vamos a usar

        MOV BL, ID
        MOV [BL], atender   ; vector[2] = dirección de la rutina "atender"
        MOV AL, 0
        INT ID              ; atender la interrupción 2
        ADD AL, 1           ; acá vuelve IRET
        HLT

; Rutina que atiende la interrupción 2
atender: MOV AL, 5
         IRET               ; recupera IP y FLAGS de la pila`,
  },
];
