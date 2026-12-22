# Sintaxis MASM y NASM

VonSim8 acepta dos estilos de lenguaje ensamblador. Se elige en **Configuración → Sintaxis del ensamblador**:

- **MASM**, el estilo de Microsoft. Es el que usa VonSim8 si no se cambia nada.
- **NASM** (_Netwide Assembler_), muy usado en Linux.

Solo cambia la forma de escribir los operandos que están en memoria. Las instrucciones, los bytes que se generan y lo que hace la CPU son los mismos.

## La diferencia: dato o dirección

Una variable tiene un **valor** y una **dirección**. Cada estilo elige una forma distinta de nombrarlos:

| Qué se quiere hacer       | MASM               | NASM              |
| ------------------------- | ------------------ | ----------------- |
| Leer el valor de `x`      | `MOV AL, x`        | `MOV AL, [x]`     |
| Obtener la dirección      | `MOV BL, OFFSET x` | `MOV BL, x`       |
| Guardar en `x`            | `MOV x, AL`        | `MOV [x], AL`     |
| Guardar un número en `x`  | `MOV x, 5`         | `MOV [x], 5`      |
| Leer el segundo elemento  | `MOV AL, x + 1`    | `MOV AL, [x + 1]` |
| Sumar 1 a `x`             | `INC x`            | `INC [x]`         |

En NASM la regla es una sola: **los corchetes acceden a la memoria**. Sin corchetes, el nombre de una variable es su dirección.

Se escriben igual en los dos estilos: el direccionamiento indirecto (`[BL]`), las constantes `EQU`, las directivas `DB` y `ORG`, los saltos, `IN`, `OUT` e `INT`.

## El mismo programa en los dos estilos

En MASM:

```vonsim
MOV AL, x          ; AL ← valor de x
ADD AL, y          ; AL ← AL + valor de y
MOV z, AL          ; z ← AL
MOV BL, OFFSET z   ; BL ← dirección de z
HLT

x DB 3
y DB 2
z DB 0
```

En NASM:

```vonsim
MOV AL, [x]        ; AL ← valor de x
ADD AL, [y]        ; AL ← AL + valor de y
MOV [z], AL        ; z ← AL
MOV BL, z          ; BL ← dirección de z
HLT

x DB 3
y DB 2
z DB 0
```

## Al cambiar de sintaxis

El programa del editor se convierte automáticamente, y también lo que tengas guardado en las misiones. Los ejemplos y las misiones se muestran en el estilo elegido. Un archivo que abras desde tu computadora **no** se convierte: tiene que estar escrito en el estilo elegido.

::: warning Olvidarse los corchetes en NASM
`MOV AL, x` es una instrucción válida en NASM, pero copia la **dirección** de `x`, no su valor. Si parece un olvido, el editor lo marca con un aviso. El programa se puede ejecutar igual.
:::

## Diferencias con el NASM real

VonSim8 trabaja con datos de 8 bits, así que no hace falta aclarar el tamaño: acepta `MOV [x], 5` y también `MOV BYTE [x], 5`. El NASM real exige la segunda forma, porque no recuerda de qué tamaño es cada variable.

Los demás ejemplos de esta documentación están escritos en MASM.
