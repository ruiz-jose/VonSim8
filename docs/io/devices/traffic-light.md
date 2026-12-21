# Semáforo

El semáforo es un dispositivo de salida con tres luces: roja, amarilla y verde. Está conectado directamente al bus en la dirección `50h` de la [memoria E/S](../modules/index), sin pasar por el [PIO](../modules/pio), así que no hace falta configurar nada: lo que se escribe con [`OUT`](../../computer/instructions/out) se ve al instante.

Cada bit del valor escrito prende una luz (`1` = encendida, `0` = apagada):

| Bit | Luz      | Valor       |
| :-: | :------- | :---------- |
| `0` | Roja     | `1` (`01h`) |
| `1` | Amarilla | `2` (`02h`) |
| `2` | Verde    | `4` (`04h`) |

Los bits 3 a 7 no se usan. Para prender varias luces a la vez, se suman sus valores: por ejemplo, `03h` prende la roja y la amarilla. Si se lee la dirección `50h` con [`IN`](../../computer/instructions/in), se obtiene el último valor escrito.

El semáforo aparece en la pantalla de la computadora cuando el programa usa la dirección `50h`.

```vonsim
; Semáforo en el puerto 50h: cada bit prende una luz
;   bit 0 = rojo (1)   bit 1 = amarillo (2)   bit 2 = verde (4)
; Ejecutalo con F8 (de a una instrucción) y mirá el semáforo.

vueltas DB 2

inicio: MOV AL, 1        ; 0000 0001b: rojo
        OUT 50h, AL
        MOV AL, 3        ; 0000 0011b: rojo y amarillo, ¡preparados!
        OUT 50h, AL
        MOV AL, 4        ; 0000 0100b: verde
        OUT 50h, AL
        MOV AL, 2        ; 0000 0010b: amarillo
        OUT 50h, AL
        SUB vueltas, 1   ; ¿quedan vueltas?
        JNZ inicio
        MOV AL, 1        ; termina en rojo
        OUT 50h, AL
        HLT
```
