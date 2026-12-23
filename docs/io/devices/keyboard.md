# Teclado

El teclado es un dispositivo de entrada que permite al usuario ingresar caracteres. Es un módulo de E/S conectado directamente al bus en la dirección `53h` de la [memoria E/S](../modules/index), sin pasar por el [PIO](../modules/pio), así que no hace falta configurar nada.

Cuando se aprieta una tecla, el teclado guarda su código [ASCII](../../reference/ascii) en su puerto. La CPU lo toma de ahí con [`IN`](../../computer/instructions/in). Es el camino inverso al de la [pantalla](./screen): la pantalla recibe caracteres con `OUT` y el teclado los entrega con `IN`.

Hay dos formas de leer una tecla.

## Con `INT 6`

La [llamada al sistema](../../computer/cpu#llamadas-al-sistema) `INT 6` espera a que se presione una tecla y guarda su código ASCII en la dirección de memoria almacenada en `BL`.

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

La rutina de `INT 6` está en la dirección `C0h`. Toma la tecla del puerto y la guarda en la memoria:

```vonsim
push AL
in AL, 53h     ; toma la tecla del puerto del teclado
mov [BL], AL   ; la guarda donde apunta BL
pop AL         ; AL queda como estaba
iret
```

## Con `IN`

Un programa también puede leer el teclado directamente, sin `INT 6`:

```vonsim
in AL, 53h     ; AL = código ASCII de la tecla
hlt
```

Está entre los ejemplos del simulador como «Leer una tecla con IN».

Si todavía no hay una tecla nueva, la CPU espera en `IN` hasta que se apriete una. Cada tecla se entrega una sola vez, aunque el puerto siga mostrando su código. El teclado es solo de entrada: lo que se escriba en la dirección `53h` con `OUT` se ignora.

::: info ¿Cómo espera una computadora real?
En VonSim8 el teclado detiene a la CPU hasta que hay una tecla, para que el programa sea más simple. En la mayoría de las computadoras, `IN` no espera: el programa consulta un registro de estado una y otra vez (_E/S programada_, como con la [impresora](./printer)), o el teclado avisa con una interrupción (_E/S por interrupciones_, como se ve más abajo).
:::

## Qué se ve

El teclado aparece en la computadora solo si el programa usa `INT 6`, la dirección `53h` o la línea `IRQ1` del [PIC](../modules/pic). Muestra el puerto `53h` y la última tecla con su código ASCII.

Cuando la CPU lee el puerto, el teclado se abre sobre la computadora y espera. Se puede hacer clic en una tecla o usar el teclado de la computadora. Al elegirla, se muestra su código ASCII, el puerto donde queda y, con `INT 6`, dónde se guarda. Después se cierra, y se ve viajar el código desde el puerto hasta la CPU. Con «Ocultar» se lo achica para mirar la computadora mientras el programa espera.

## Interrumpir con el teclado

El teclado también está conectado a la línea `IRQ1` del [PIC](../modules/pic). Si el programa usa el PIC, el teclado se ve completo todo el tiempo y cada tecla que se aprieta en él, con un clic o un toque, pide una interrupción. No hace falta que el programa la esté esperando: el código de la tecla queda en el puerto `53h`, y la rutina que atiende la interrupción puede leerlo con `IN AL, 53h`.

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
