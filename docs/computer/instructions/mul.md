# MUL

Esta instrucción multiplica `AL` por un registro de 8 bits. El producto de dos números de 8 bits puede ocupar hasta 16 bits, así que **no entra en un solo registro**: el resultado se guarda en dos, `DL` (parte alta) y `AL` (parte baja). A este par se lo escribe `DL:AL`.

```vonsim
MOV AL, 20h
MOV BL, 10h
MUL BL        ; DL:AL ← 20h × 10h = 0200h → DL = 02h, AL = 00h
```

`AL` y `DL` se usan siempre, aunque no se escriban en la instrucción (son operandos _implícitos_). Si `DL` tenía un dato, `MUL` lo pisa.

Los [_flags_](../cpu#flags) se modifican de la siguiente manera:

- Si `DL` no es cero (el resultado no entró en `AL`), entonces `C=1` y `O=1`. De lo contrario, `C=0` y `O=0`.
- `Z` y `S` no se modifican.

## Uso

```vonsim
MUL reg
```

_reg_ tiene que ser un registro: `AL`, `BL`, `CL` o `DL`. Para multiplicar por un número fijo o por una variable, primero se lo copia a un registro con [`MOV`](./mov).

## Ciclo de instrucción

Después de la búsqueda, la ejecución es un solo paso:

| Paso | Acción                              |
| :--: | :---------------------------------- |
|  4   | `DL:AL ← AL MUL reg \| update(FLAGS)` |

## Codificación

`1101_10Rx`

`Rx`: índice del registro (2 bits).

| Registro | Binario |
| :------: | :-----: |
|    AL    |   00    |
|    BL    |   01    |
|    CL    |   10    |
|    DL    |   11    |
