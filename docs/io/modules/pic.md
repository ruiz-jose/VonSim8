# PIC

El _programmable interrupt controller_ (PIC) es un módulo que se encuentra entre los dispositivos que emiten [interrupciones](../../computer/cpu#interrupciones) y la CPU. Como la CPU tiene solo una línea de entrada, este dispositivo se encarga de recibir interrupciones de múltiples dispositivos y multiplexar sus pedidos en esta única línea.

Está basado en el PIC 8259A de Intel, pero con algunas modificaciones para simplificar su funcionamiento.

## Líneas

El PIC cuenta con 8 líneas: de la `IRQ0` a la `IRQ7` (no todas son utilizadas). Cada línea tiene un registro de 8 bits en la memoria E/S relacionado. La línea `IRQ0` tiene la dirección `24h`, la línea `IRQ1` tiene la dirección `25h`, y así hasta la línea `IRQ7`, con la dirección `2Bh`. En cada uno de estos registros se almacena el número de interrupción que corresponde a cada línea.

Cuando uno de los módulos o dispositivos quiera interrumpir a la CPU, el número de interrupción que el PIC enviará será el almacenado en el registro correspondiente a la línea que se interrumpió, independizando así el número de interrupción del número de línea.

Las líneas están conectadas a los siguientes dispositivos:

| Línea  | Módulo/Disp.                |
| :----: | :-------------------------- |
| `IRQ0` | [Timer](./timer)            |
| `IRQ1` | [Teclado](../devices/keyboard#interrumpir-con-el-teclado) |
| `IRQ2` | [Handshake](./handshake)    |
| `IRQ3` | [DMA](./dma)                |
| `IRQ4` | --                          |
| `IRQ5` | --                          |
| `IRQ6` | --                          |
| `IRQ7` | --                          |

## Control

El PIC cuenta con tres registros adicionales de control. En los siguientes registros, cada bit corresponde con una línea de interrupción: el bit menos significativo corresponde a la línea `IRQ0` y el más significativo a la línea `IRQ7`.

El registro `IMR` o _interrupt mask register_ (dirección `21h` de la [memoria E/S](./index)) es el que se utiliza para enmascarar (o "inhabilitar") líneas de interrupción. Si el bit correspondiente a una línea es `1`, esta línea está enmascarada y no se emitirá la interrupción a la CPU. Si el bit es `0`, la línea está habilitada y se emitirá la interrupción a la CPU. Este puede ser modificado por la CPU.

El registro `IRR` o _interrupt request register_ (dirección `22h` de la [memoria E/S](./index)) indica las interrupciones pendientes. Si el bit correspondiente a una línea es `1`, esta línea tiene una interrupción pendiente. Si el bit es `0`, no tiene interrupciones pendientes. Este es modificado por el PIC y es de solo lectura para la CPU.

El registro `ISR` o _in-service register_ (dirección `23h` de la [memoria E/S](./index)) indica qué interrupción está siendo atendida en un instante dado. Si el bit correspondiente a una línea es `1`, esta línea está siendo atendida. Si el bit es `0`, no está siendo atendida. Este es modificado por el PIC y es de solo lectura para la CPU.

## Funcionamiento

Cuando una línea de interrupción se activa, el PIC la encola en el registro `IRR`. Si la línea no está enmascarada y no hay otra interrupción siendo atendida (es decir, si `ISR = 00h`), el PIC envía la señal de interrupción a la CPU activando línea `INTR`.

Cuando la CPU esté lista para atender la interrupción, comienza el ciclo de _interrupt acknowledge_.

1. La CPU responde al `INTR` enviando un pulso por la línea `INTA`.
2. Al recibir la señal, el PIC marca la línea como _in-service_ en el registro `ISR` y la saca de la cola en el registro `IRR`.
3. El PIC envía por el bus de datos el número de interrupción correspondiente a la línea que está siendo atendida.
4. La CPU envía nuevamente un pulso por la línea `INTA`.
5. El PIC apaga la línea `INTR`.

Para indicarle al PIC que la rutina de interrupción terminó, la CPU escribe en la dirección `20h` de la [memoria E/S](./index) el byte de fin de interrupción o `EOI`, que es, coincidentemente, `20h`. Al leer este byte, el PIC desmarca la línea como _in-service_ en el registro `ISR`. Si hay interrupciones pendientes, el PIC activa la línea `INTR` nuevamente, repitiendo el proceso.

::: tip Nota
Este PIC no soporta interrupciones anidadas. Si una interrupción ocurre mientras otra está siendo atendida, la segunda se encolará en el registro `IRR` y se atenderá cuando la primera termine, sin importar su prioridad.
:::

### Prioridades

Cuando hay más de una interrupción pendiente, el PIC atiende primero la de mayor prioridad. La prioridad de cada línea está determinada por su número de interrupción. Las líneas con menor número de interrupción tienen mayor prioridad. Por ejemplo, la línea `IRQ0` tiene mayor prioridad que la línea `IRQ1`.

## Verlo en el simulador

Cuando el programa usa el PIC, el panel **Interrupción paso a paso** sigue cada interrupción por hardware en 9 pasos: el pedido en `IRR`, `INTR`, `INTA`, el envío del número, `FLAGS` e `IP` a la pila, la lectura del vector, la rutina, el `EOI` y el `IRET`. También avisa si la línea está enmascarada en `IMR` o si la CPU tiene las interrupciones inhabilitadas. Se puede ocultar desde la [configuración](../../simulator/#configuracion).
