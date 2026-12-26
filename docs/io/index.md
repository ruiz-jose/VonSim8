# E/S: Conceptos generales

Por defecto, los únicos componentes conectados al bus son la [CPU](../computer/cpu) y la [memoria principal](../computer/memory). Los [módulos](./modules/index) de entrada/salida y los otros [dispositivos](./devices/index) se conectan solos cuando el programa los usa: al abrir un ejemplo o al ejecutar, el simulador mira qué puertos usa el programa con `IN` y `OUT` y qué interrupciones llama con `INT`. Para ver un dispositivo que el programa no usa, se lo deja a la vista desde la [Configuración](../simulator/#dispositivos).

Estos son los grupos:

- **Teclado**: un [teclado](./devices/keyboard) conectado directamente al bus, sin configuración, si el programa usa `INT 6`, la dirección `53h` o la línea `IRQ1` del PIC.
- **Pantalla**: una [pantalla](./devices/screen) conectada directamente al bus, sin configuración, si el programa usa `INT 7` o la dirección `52h`.
- **PIC**: un [PIC](./modules/pic), que recibe las interrupciones de los demás.
- **Timer y reloj**: un [timer](./modules/timer) con su [reloj](./devices/clock). Necesita el PIC para avisar.
- **Llaves y luces**: [llaves y luces](./devices/switches-and-leds) conectadas por un [PIO](./modules/pio).
- **Impresora**: una [impresora Centronics](./devices/printer) conectada por un [Handshake](./modules/handshake).
- **Semáforo**: un [semáforo](./devices/traffic-light) conectado directamente al bus, sin configuración.
- **Display de 7 segmentos**: un [display de 7 segmentos](./devices/seven-segment) conectado directamente al bus, sin configuración.
- **Pantalla de píxeles**: una [pantalla de 8×8 píxeles](./devices/pixel-display) conectada directamente al bus, sin configuración.
- **DMA**: un módulo de [acceso directo a memoria](./modules/dma) que copia bloques de memoria sin la CPU y avisa al terminar por el [PIC](./modules/pic).
