# Memoria E/S

La memoria de entrada/salida se encuentra aislada de la memoria principal. Es decir, para acceder a ella se utilizan exclusivamente las instrucciones [`IN`](../../computer/instructions/in) y [`OUT`](../../computer/instructions/out). Cuando se quiere acceder a un módulo de entrada/salida, la [CPU](../../computer/cpu) activa la señal `IO/M`, lo que causa que un selector de chips (_chip select_) lea la dirección del bus del direcciones y envíe la señal de lectura/escritura al módulo correspondiente.

El rango de direcciones de la memoria de entrada/salida es de `00h` hasta `FFh` (256 direcciones).

## Registros de E/S

Estos son las registros de entrada/salida disponibles en el simulador, todos de 8 bits:

| Dirección | Nombre  | Módulo                                             |
| :-------: | :-----: | :------------------------------------------------- |
|   `10h`   | `CONT`  | [Timer](./timer)                                   |
|   `11h`   | `COMP`  | [Timer](./timer)                                   |
|   `20h`   |  `EOI`  | [PIC](./pic)                                       |
|   `21h`   |  `IMR`  | [PIC](./pic)                                       |
|   `22h`   |  `IRR`  | [PIC](./pic)                                       |
|   `23h`   |  `ISR`  | [PIC](./pic)                                       |
|   `24h`   | `IRQ0`  | [PIC](./pic)                                       |
|   `25h`   | `IRQ1`  | [PIC](./pic)                                       |
|   `26h`   | `IRQ2`  | [PIC](./pic)                                       |
|   `27h`   | `IRQ3`  | [PIC](./pic)                                       |
|   `28h`   | `IRQ4`  | [PIC](./pic)                                       |
|   `29h`   | `IRQ5`  | [PIC](./pic)                                       |
|   `2Ah`   | `IRQ6`  | [PIC](./pic)                                       |
|   `2Bh`   | `IRQ7`  | [PIC](./pic)                                       |
|   `30h`   |  `PA`   | [PIO](./pio)                                       |
|   `31h`   |  `PB`   | [PIO](./pio)                                       |
|   `32h`   |  `CA`   | [PIO](./pio)                                       |
|   `33h`   |  `CB`   | [PIO](./pio)                                       |
|   `40h`   | `DATA`  | [Handshake](./handshake)                           |
|   `41h`   | `STATE` | [Handshake](./handshake)                           |
|   `50h`   |   --    | [Semáforo](../devices/traffic-light)               |
|   `51h`   |   --    | [Display de 7 segmentos](../devices/seven-segment) |
|   `52h`   |   --    | [Pantalla](../devices/screen)                      |
|   `53h`   |   --    | [Teclado](../devices/keyboard)                     |
|   `60h`   | `ORIG`  | [DMA](./dma)                                       |
|   `61h`   | `DEST`  | [DMA](./dma)                                       |
|   `62h`   | `CONT`  | [DMA](./dma)                                       |
|   `63h`   | `CTRL`  | [DMA](./dma)                                       |
|   `70h`   | `FILA0` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `71h`   | `FILA1` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `72h`   | `FILA2` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `73h`   | `FILA3` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `74h`   | `FILA4` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `75h`   | `FILA5` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `76h`   | `FILA6` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `77h`   | `FILA7` | [Pantalla de píxeles](../devices/pixel-display)    |
|   `78h`   | `COLOR` | [Pantalla de píxeles](../devices/pixel-display)    |
