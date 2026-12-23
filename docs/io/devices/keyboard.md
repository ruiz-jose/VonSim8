# Teclado

El teclado es un dispositivo de entrada que permite al usuario ingresar caracteres al sistema. La forma de comunicarse con el teclado es mediante una [llamada al sistema](../../computer/cpu#llamadas-al-sistema). Esto es así por simplicidad, ya que un teclado real es mucho más complejo.

Con la llamada `INT 6` se detiene la ejecución del código hasta que se presione una tecla en el teclado. El carácter que correspona será guardado en la dirección de memoria almacenada en `BL` según su representación en ASCII.

```vonsim
car db 0
mov bl, offset car
int 6
; El usuario escribe un carácter
hlt

; El carácter escrito se almacenó en 'car'.
; Por ejemplo, si el usuario presionó la tecla 'a', entonces
; se almacena el valor 61h en 'car'.
```

Cuando el programa llega a `INT 6`, el teclado se abre sobre la computadora y espera. Se puede hacer clic en una tecla o usar el teclado de la computadora. Al elegirla, se muestra su código ASCII y dónde se guarda, y el teclado se cierra. Con «Ocultar» se lo achica para mirar la computadora mientras el programa espera.

## Interrumpir con el teclado

El teclado también está conectado a la línea `IRQ1` del [PIC](../modules/pic). Si el programa usa el PIC, el teclado se ve completo todo el tiempo y cada tecla que se aprieta en él, con un clic o un toque, pide una interrupción. No hace falta que el programa la esté esperando.

Este programa cuenta cuántas teclas se apretaron. Está entre los ejemplos del simulador como «Contador de pulsaciones».

```vonsim
; Programa: Contador de pulsaciones de cualquier tecla usando interrupciones
;
; Cómo probarlo: ejecutalo con F4 y apretá teclas en el Teclado de la
; computadora. Cada tecla pide una interrupción por la línea IRQ1 del PIC y
; la rutina atenderPress suma 1 a la variable "cantidad" en la memoria.

;-----------------------------------------------
; 1) Definiciones y variables
;-----------------------------------------------

cantidad db 0          ; Variable: almacena la cantidad de veces que se presionó una tecla

ID   EQU 1             ; ID de la interrupción de teclado (puede ser 0-7)
IMR  EQU 21h           ; Dirección del registro IMR (máscara de interrupciones)
EOI  EQU 20h           ; Dirección para enviar End Of Interrupt al PIC
IRQ1 EQU 25h           ; Dirección para configurar la línea IRQ1 (teclado)

;-----------------------------------------------
; 2) Inicialización del PIC y vector de interrupción
;-----------------------------------------------

; 2.1) Habilitar solo la interrupción de teclado (IRQ1)
mov al, 11111101b      ; Habilita solo IRQ1 (bit 1 en 0), el resto deshabilitado
out IMR, al

; 2.2) Configurar el ID de la interrupción para IRQ1
mov al, ID             ; Cargar el ID elegido para teclado
out IRQ1, al

; 2.3) Asociar el vector de interrupción con la subrutina atenderPress
mov bl, ID             ; BL = ID de la interrupción
mov [bl], atenderPress ; Vector de interrupción: dirección de la rutina

;-----------------------------------------------
; 3) Bucle principal (espera activa)
;-----------------------------------------------

loop: jmp loop         ; Espera indefinida (el programa queda esperando interrupciones)

hlt                    ; (Opcional) Detiene la CPU si sale del bucle

;-----------------------------------------------
; 4) Rutina de atención de la interrupción de teclado
;-----------------------------------------------

org 50h                ; Dirección de la subrutina de atención

atenderPress:
    inc cantidad       ; Incrementa el contador cada vez que se presiona una tecla
    mov al, 20h        ; Código de End Of Interrupt (EOI)
    out EOI, al        ; Notifica al PIC que terminó la atención
    iret               ; Retorna de la interrupción
```
