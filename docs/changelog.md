# Notas de versión

### 22 de diciembre de 2026

- Nueva opción para elegir la [sintaxis del ensamblador](./computer/masm-nasm): MASM (la de siempre) o NASM, donde los datos de memoria van entre corchetes. Al cambiarla, el programa del editor, los ejemplos y las misiones se convierten automáticamente.

### 21 de diciembre de 2026

- Nuevo [DMA](./io/modules/dma) de 8 bits en las direcciones `60h` a `63h`: copia bloques de memoria con las señales `HOLD`/`HLDA` y avisa al terminar por la línea `IRQ3` del [PIC](./io/modules/pic). Nuevo ejemplo «Copiar con DMA».
- Nuevo [semáforo](./io/devices/traffic-light) en la dirección `50h` y nuevo [display de 7 segmentos](./io/devices/seven-segment) en la dirección `51h`, con sus ejemplos.

### 20 de septiembre de 2025

- Basado en la nueva versión de VonSim
