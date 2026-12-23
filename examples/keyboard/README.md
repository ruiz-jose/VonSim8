# Leer el teclado

El teclado es un módulo de E/S en el puerto `53h`. Guarda ahí el código ASCII de la tecla apretada, y la CPU lo toma con `IN`. La rutina de `INT 6` hace lo mismo y después guarda la tecla en la dirección que está en `BL`.

- `int6-test.asm`: lee una tecla con `INT 6`.
- `read-in.asm`: lee una tecla con `IN`, sin usar `INT 6`.

Más detalles en la [documentación del teclado](../../docs/io/devices/keyboard.md).
