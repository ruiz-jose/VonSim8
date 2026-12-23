# Escribir en la pantalla con `OUT`

La pantalla es un módulo de E/S en el puerto `52h`. La CPU le envía el código ASCII de un carácter por vez, y la pantalla lo guarda en su memoria de video y lo muestra. La rutina de `INT 7` hace lo mismo.

- `write-out-message.asm`: envía un mensaje carácter por carácter, sin usar `INT 7`.

Más detalles en la [documentación de la pantalla](../../docs/io/devices/screen.md).
