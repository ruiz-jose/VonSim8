# Notas de versión

### 21 de diciembre de 2026

- Nuevo [DMA](./io/modules/dma) de 8 bits en las direcciones `60h` a `63h`: copia bloques de memoria con las señales `HOLD`/`HLDA` y avisa al terminar por la línea `IRQ3` del [PIC](./io/modules/pic). Nuevo ejemplo «Copiar con DMA».
- Nuevo [semáforo](./io/devices/traffic-light) en la dirección `50h` y nuevo [display de 7 segmentos](./io/devices/seven-segment) en la dirección `51h`, con sus ejemplos.

### 20 de septiembre de 2025

- Basado en la nueva versión de VonSim
