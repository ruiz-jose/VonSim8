# E/S: Conceptos generales

Por defecto, los únicos componentes conectados al bus la [CPU](../computer/cpu) y la [memoria principal](../computer/memory). El simulador puede configurarse para conectar [módulos](./modules/index) de entrada/salida al bus y otros [dispositivos](./devices/index).

Estos se encuentran agrupados, y cada uno de estos grupos puede conectarse solo si lo desea el usuario:

- **Teclado**: un [teclado](./devices/keyboard), si el programa usa `INT 6` o la línea `IRQ1` del PIC.
- **Pantalla**: una [pantalla](./devices/screen), si el programa usa `INT 7`.
- **PIC**: un [PIC](./modules/pic), además de
  - la [tecla F10](./devices/f10) para interrumpir,
  - y un [timer](./modules/timer) con su [reloj](./devices/clock).
- **PIO**: un [PIO](./modules/pio) que puede conectarse a
  - [llaves y luces](./devices/switches-and-leds)
  - o a una [impresora Centronics](./devices/printer).
- **Handshake**: Una [impresora Centronics](./devices/printer) conectada por un [Handshake](./modules/handshake).
- **Semáforo**: un [semáforo](./devices/traffic-light) conectado directamente al bus, sin configuración.
- **Display de 7 segmentos**: un [display de 7 segmentos](./devices/seven-segment) conectado directamente al bus, sin configuración.
- **Pantalla de píxeles**: una [pantalla de 8×8 píxeles](./devices/pixel-display) conectada directamente al bus, sin configuración.
- **DMA**: un módulo de [acceso directo a memoria](./modules/dma) que copia bloques de memoria sin la CPU y avisa al terminar por el [PIC](./modules/pic).
