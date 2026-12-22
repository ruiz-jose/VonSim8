# DIV

Esta instrucción divide `AL` por un registro de 8 bits. El **cociente** queda en `AL` y el **resto** en `DL`.

```vonsim
MOV AL, 17
MOV BL, 5
DIV BL        ; AL ← 3 (cociente), DL ← 2 (resto)
```

`AL` y `DL` se usan siempre, aunque no se escriban en la instrucción (son operandos _implícitos_). Si `DL` tenía un dato, `DIV` lo pisa. Los [_flags_](../cpu#flags) no se modifican.

## División por cero

Dividir por cero no tiene resultado. Si el divisor vale `0`, la ALU no divide y la CPU dispara una **excepción**: la [interrupción](../cpu#interrupciones) número `0`. Es igual que ejecutar `INT 0`:

1. guarda los _flags_ en la pila,
2. inhabilita las interrupciones (`IF=0`),
3. guarda `IP` en la pila (la dirección de la instrucción que sigue al `DIV`),
4. lee la celda `00h` del vector de interrupciones,
5. salta a la rutina que está en esa dirección.

`AL` y `DL` no cambian. La rutina termina con [`IRET`](./iret), y el programa sigue en la instrucción siguiente al `DIV`.

El programa tiene que guardar en la celda `00h` la dirección de su rutina antes de dividir:

```vonsim
aviso DB "Error"

        MOV BL, 0
        MOV [BL], atender_div_cero  ; vector[0] = dirección de la rutina
        MOV AL, 17
        DIV BL              ; BL = 0 → interrupción 0
        HLT

; Rutina de tratamiento de la interrupción 0, lejos del programa (60h)
        ORG 60h
atender_div_cero:
        MOV BL, OFFSET aviso
        MOV AL, 5
        INT 7               ; muestra "Error" en la pantalla
        IRET
```

Cuando un programa usa `DIV`, el ensamblador deja libre el vector de interrupciones (`00h` a `07h`) y el código empieza en `08h`, igual que con `INT`.

## Uso

```vonsim
DIV reg
```

_reg_ tiene que ser un registro: `AL`, `BL`, `CL` o `DL`.

## Ciclo de instrucción

Después de la búsqueda, si el divisor no es cero, la ejecución es un solo paso:

| Paso | Acción                                 |
| :--: | :------------------------------------- |
|  4   | `AL ← AL DIV reg \| DL ← AL MOD reg` |

Si el divisor es cero, siguen los pasos de la interrupción 0:

| Paso | Acción                                               |
| :--: | :--------------------------------------------------- |
|  4   | `ri ← 0 \| SP ← SP - 1`                              |
|  5   | `MBR ← FLAGS \| MAR ← SP`                            |
|  6   | `write(Memoria[MAR]) ← MBR \| update(Flags I=0)`     |
|  7   | `MBR ← IP \| SP ← SP - 1`                            |
|  8   | `MAR ← SP`                                           |
|  9   | `write(Memoria[MAR]) ← MBR`                          |
|  10  | `MAR ← ri`                                           |
|  11  | `MBR ← read(Memoria[MAR])`                           |
|  12  | `IP ← MBR`                                           |

## Codificación

`1110_10Rx`

`Rx`: índice del registro (2 bits).

| Registro | Binario |
| :------: | :-----: |
|    AL    |   00    |
|    BL    |   01    |
|    CL    |   10    |
|    DL    |   11    |
