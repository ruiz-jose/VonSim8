# Pantalla de píxeles

La pantalla de píxeles es un dispositivo de salida para hacer dibujos. Tiene 8 filas de 8 píxeles y está conectada directamente al bus de la [memoria E/S](../modules/index), sin pasar por el [PIO](../modules/pio), así que no hace falta configurar nada: lo que se escribe con [`OUT`](../../computer/instructions/out) se ve al instante.

## Las filas

Cada fila es un puerto: la de arriba es `70h` y la de abajo, `77h`. Cada bit del valor escrito es un píxel (`1` = prendido, `0` = apagado), y el bit `7` es el de la izquierda. Por eso un dibujo escrito en binario ya se parece a lo que se ve en la pantalla:

| Dirección | Valor       | Se ve      |
| :-------: | :---------- | :--------- |
|   `70h`   | `00111100b` | `··████··` |
|   `71h`   | `01000010b` | `·█····█·` |
|   `72h`   | `10100101b` | `█·█··█·█` |
|   `73h`   | `10000001b` | `█······█` |
|   `74h`   | `10100101b` | `█·█··█·█` |
|   `75h`   | `10011001b` | `█··██··█` |
|   `76h`   | `01000010b` | `·█····█·` |
|   `77h`   | `00111100b` | `··████··` |

## El color

El puerto `78h` guarda el color con el que se pintan las filas que se escriban **después**. Las que ya estaban dibujadas no cambian, así que cada fila puede tener su color. Se forma sumando luces: el bit `0` es rojo, el bit `1` es verde y el bit `2` es azul.

| Valor | Color                    |
| :---: | :----------------------- |
|  `0`  | apagado                  |
|  `1`  | rojo (el color inicial)  |
|  `2`  | verde                    |
|  `3`  | amarillo (rojo + verde)  |
|  `4`  | azul                     |
|  `5`  | violeta (rojo + azul)    |
|  `6`  | celeste (verde + azul)   |
|  `7`  | blanco (los tres juntos) |

Si se lee cualquiera de estas direcciones con [`IN`](../../computer/instructions/in), se obtiene el último valor escrito.

La pantalla aparece en la computadora cuando el programa usa alguna de estas direcciones, sea con el número (`OUT 70h, AL`) o cargándolo en `DL` (`MOV DL, 70h` y `OUT DL, AL`).

## Ejemplo

Para recorrer las filas con un bucle, el número de puerto va en `DL`:

```vonsim
; Dibuja una carita: copia 8 bytes de la memoria a las 8 filas

cara  DB 00111100b
      DB 01000010b
      DB 10100101b
      DB 10000001b
      DB 10100101b
      DB 10011001b
      DB 01000010b
      DB 00111100b

      MOV AL, 3            ; amarillo
      OUT 78h, AL
      MOV BL, OFFSET cara  ; BL apunta a la primera fila del dibujo
      MOV DL, 70h          ; DL tiene el puerto de la primera fila
fila: MOV AL, [BL]         ; lee una fila del dibujo
      OUT DL, AL           ; ¡aparece en la pantalla!
      ADD BL, 1            ; siguiente fila en la memoria
      ADD DL, 1            ; siguiente puerto
      CMP DL, 78h          ; ¿ya se dibujaron las 8 filas?
      JNZ fila
      HLT
```
