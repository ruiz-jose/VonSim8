# Display de 7 segmentos

El display de 7 segmentos es un dispositivo de salida que muestra un dígito con siete segmentos (de la `a` a la `g`) y un punto decimal. Está conectado directamente al bus en la dirección `51h` de la [memoria E/S](../modules/index), sin pasar por el [PIO](../modules/pio), así que no hace falta configurar nada: lo que se escribe con [`OUT`](../../computer/instructions/out) se ve al instante.

Los segmentos se ubican así:

```
   a
 f   b
   g
 e   c
   d    .
```

Cada bit del valor escrito prende un segmento (`1` = encendido, `0` = apagado):

| Bit  |  `7`  | `6` | `5` | `4` | `3` | `2` | `1` | `0` |
| :--- | :---: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| Seg. | punto | `g` | `f` | `e` | `d` | `c` | `b` | `a` |

Por ejemplo, el `1` usa los segmentos `b` y `c`, así que se escribe `00000110b = 06h`. Si se lee la dirección `51h` con [`IN`](../../computer/instructions/in), se obtiene el último valor escrito.

Estos son los valores para los dígitos del 0 al 9:

| Dígito | Segmentos       | Valor |
| :----: | :-------------- | :---: |
|  `0`   | `a b c d e f`   | `3Fh` |
|  `1`   | `b c`           | `06h` |
|  `2`   | `a b d e g`     | `5Bh` |
|  `3`   | `a b c d g`     | `4Fh` |
|  `4`   | `b c f g`       | `66h` |
|  `5`   | `a c d f g`     | `6Dh` |
|  `6`   | `a c d e f g`   | `7Dh` |
|  `7`   | `a b c`         | `07h` |
|  `8`   | `a b c d e f g` | `7Fh` |
|  `9`   | `a b c d f g`   | `6Fh` |

Para prender también el punto, se suma `80h`: por ejemplo, `86h` muestra «1.».

El display aparece en la pantalla de la computadora cuando el programa usa la dirección `51h`.

```vonsim
; Cuenta de 0 a 9: busca en una tabla qué segmentos forman
; cada número y los manda al display con OUT.

digitos DB 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh  ; 0 al 9

         MOV BL, OFFSET digitos   ; BL apunta al primer dígito de la tabla
         MOV CL, 10               ; 10 dígitos para mostrar
mostrar: MOV AL, [BL]             ; segmentos del dígito actual
         OUT 51h, AL              ; ¡se ve en el display!
         ADD BL, 1                ; siguiente dígito
         SUB CL, 1
         JNZ mostrar
         HLT
```
