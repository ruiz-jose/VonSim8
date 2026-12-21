# DMA

El _direct memory access_ (DMA, acceso directo a memoria) es un módulo que copia un bloque de bytes de una zona de la [memoria principal](../../computer/memory) a otra sin que la [CPU](../../computer/cpu) tenga que ejecutar una instrucción por cada byte. La CPU solo lo programa (desde dónde, hacia dónde y cuántos bytes) y lo arranca. Desde ahí, el DMA hace la copia por su cuenta.

Está basado en el DMA del MSX88, pero reducido al mínimo para mostrar la idea: es de 8 bits y solo copia de memoria a memoria.

## Registros

Cuenta con cuatro registros de 8 bits:

- `ORIG` (dirección `60h` de la [memoria E/S](./index)): dirección de origen, de donde se lee el próximo byte.
- `DEST` (dirección `61h` de la [memoria E/S](./index)): dirección de destino, donde se escribe el próximo byte.
- `CONT` (dirección `62h` de la [memoria E/S](./index)): cantidad de bytes que faltan copiar.
- `CTRL` (dirección `63h` de la [memoria E/S](./index)): registro de control.

Después de copiar cada byte, el DMA suma uno a `ORIG` y a `DEST` y le resta uno a `CONT`. Las direcciones dan la vuelta de `FFh` a `00h`, igual que en la memoria.

El registro `CTRL` usa solo dos bits:

| Bit | Nombre   | Significado                                                                            |
| :-: | :------- | :------------------------------------------------------------------------------------- |
| `0` | Arrancar | Con `1` empieza la copia. El DMA lo vuelve a `0` cuando termina.                       |
| `1` | Modo     | `0` = robo de ciclo (un byte por vez). `1` = ráfaga (todos los bytes de una sola vez). |

Por ejemplo, `CTRL = 01h` arranca en modo robo de ciclo y `CTRL = 03h` arranca en modo ráfaga. Como el bit 0 vuelve a `0` al terminar, la CPU también puede leer `CTRL` con [`IN`](../../computer/instructions/in) para saber si el DMA sigue copiando.

## El bus: `HOLD` y `HLDA`

La CPU y el DMA comparten el mismo bus, así que no pueden usarlo a la vez. Mientras el DMA está copiando, al final de cada instrucción:

1. El DMA pide el bus activando la línea `HOLD`.
2. La CPU termina la instrucción, le cede el bus y lo confirma activando la línea `HLDA` (_hold acknowledge_). Mientras tanto, la CPU espera.
3. El DMA lee un byte de memoria en la dirección `ORIG` y lo escribe en la dirección `DEST`.
4. El DMA apaga `HOLD`, la CPU apaga `HLDA` y el bus vuelve a la CPU, que sigue con la próxima instrucción.

En **modo robo de ciclo**, el paso 3 copia un solo byte, así que la copia se intercala con las instrucciones de la CPU. En **modo ráfaga**, el paso 3 se repite hasta copiar todos los bytes, y recién ahí la CPU recupera el bus.

En el simulador, la CPU cede el bus solo entre instrucciones, nunca en medio de una. Es una simplificación para que la animación se pueda seguir paso a paso.

## Fin de la copia

Cuando `CONT` llega a `0`, el DMA pone el bit 0 de `CTRL` en `0` y avisa que terminó con una interrupción por la línea `IRQ3` del [PIC](./pic). Si el programa no usa el PIC, el DMA termina igual, pero sin interrumpir.

## Ejemplo

Este programa copia la palabra `HOLA` (que queda en `2Ah`) a la dirección `3Ah`, la fila de abajo en la grilla de memoria. Está entre los ejemplos del simulador como «Copiar con DMA».

```vonsim
mensaje db "HOLA"        ; Origen: lo que se va a copiar (queda en 2Ah)
listo   db 0             ; La rutina de interrupción lo pone en 1

COPIA EQU 3Ah            ; Destino: la fila de abajo, justo debajo de "HOLA"

ORIG EQU 60h             ; DMA: dirección de origen
DEST EQU 61h             ; DMA: dirección de destino
CONT EQU 62h             ; DMA: cantidad de bytes a copiar
CTRL EQU 63h             ; DMA: control (bit 0 = arrancar, bit 1 = ráfaga)

EOI  EQU 20h             ; PIC: fin de interrupción
IMR  EQU 21h             ; PIC: máscara de interrupciones
IRQ3 EQU 27h             ; PIC: ID de la línea del DMA
ID   EQU 3               ; ID de la interrupción del DMA

; 1) PIC: habilitar solo IRQ3 (DMA) e instalar la rutina
mov al, 11110111b        ; Bit 3 en 0: IRQ3 habilitada
out IMR, al
mov al, ID
out IRQ3, al
mov bl, ID
mov [bl], fin_dma        ; Vector de interrupciones: ID -> fin_dma

; 2) Programar el DMA
mov al, offset mensaje
out ORIG, al             ; Copiar desde "mensaje"...
mov al, COPIA
out DEST, al             ; ...hacia 3Ah...
mov al, 4
out CONT, al             ; ...4 bytes
mov al, 1                ; Arrancar en modo robo de ciclo
out CTRL, al

; 3) La CPU sigue con lo suyo mientras el DMA copia
espera: cmp listo, 0
        jz espera
hlt

; 4) Rutina de interrupción: el DMA terminó
org 50h
fin_dma:
        mov listo, 1
        mov al, 20h
        out EOI, al      ; Avisar al PIC que terminó la atención
        iret
```

Para probar el modo ráfaga, cambiá `mov al, 1` por `mov al, 11b` antes de `out CTRL, al`.

El DMA aparece en la pantalla de la computadora cuando el programa usa alguna de las direcciones `60h` a `63h`.
