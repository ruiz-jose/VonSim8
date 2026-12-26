# Reloj

El reloj es un dispositivo que hace tic cada segundo. Se puede acelerar en **Configuración → Frecuencia del Timer**. Al hacer tic, incrementa el registro `CONT` del [_timer_](../modules/timer) en uno, y su aguja da una vuelta completa.

```vonsim
; Programa: Muestra "hola" en la pantalla a los 3 segundos de iniciado y luego termina.
; Utiliza la interrupción del TIMER (línea IRQ0 del PIC, ID = 5).

org 10h
mensaje db "hola"        ; Mensaje a mostrar
imprimio db 0            ; Flag para saber si ya imprimió

; Definición de direcciones de registros de dispositivos
CONT equ 10h             ; Registro de conteo del timer
COMP equ 11h             ; Registro de comparación del timer

EOI  equ 20h             ; End Of Interrupt (para PIC)
IMR  equ 21h             ; Interrupt Mask Register (PIC)
IRQ0 equ 24h             ; Registro con el ID de la línea IRQ0 (timer)

org 20h                  ; Comienzo del código principal

; --- Habilitar interrupciones del timer ---
; IMR = 1111 1110b (solo habilita interrupciones del timer)
mov al, 11111110b        ; Habilita interrupciones del timer (bit 0 en 0)
out IMR, al

; --- Configurar vector de interrupción del timer ---
mov al, 5                ; ID de interrupción del timer
out IRQ0, al             ; La línea IRQ0 va a pedir la interrupción 5

; --- Instalar rutina de interrupción en el vector ---
mov bl, 5                ; BL = posición 5 del vector de interrupciones
mov [bl], imp_msj        ; vector[5] = dirección de la rutina imp_msj

; --- Configurar timer para 3 segundos ---
mov al, 3                ; Valor de comparación (3 segundos)
out COMP, al

mov al, 0                ; Reinicia el contador del timer
out CONT, al

; --- Esperar a que se imprima el mensaje ---
loopinf: cmp imprimio, 0 ; ¿Ya imprimió?
         jz loopinf      ; Si no, sigue esperando

hlt                      ; Termina el programa

; --- Rutina de interrupción del timer ---
org 50h
imp_msj:
         mov bl, offset mensaje ; Dirección del mensaje
         mov al, 4             ; Cantidad de caracteres de "hola"
         int 7                 ; Muestra el mensaje en la pantalla
         mov imprimio, 1       ; Marca que ya imprimió
         mov al, 20h           ; Señal de fin de interrupción
         out EOI, al           ; Notifica al PIC
         iret                  ; Retorna de la interrupción
```
