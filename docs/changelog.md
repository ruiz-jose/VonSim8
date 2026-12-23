# Notas de versión

### 23 de diciembre de 2026

- Nueva [pantalla de píxeles](./io/devices/pixel-display) de 8×8 en las direcciones `70h` a `78h`, para dibujar: cada fila es un puerto y cada bit, un píxel, con 7 colores. Cinco ejemplos nuevos: «Un píxel que se mueve», «Dibujar la letra A», «Dibujar una carita», «Dibujar a Super Mario» y «Un corazón que late».
- Los programas que usan `OUT DL, AL` también muestran solos los dispositivos que necesitan.
- La rutina de teclado (`INT 6`) y la de pantalla (`INT 7`), con su dirección en el vector de interrupciones, se cargan en memoria solo si el programa las usa.
- Con el celular acostado, el diagrama completo ocupa casi toda la pantalla, con los botones de ejecución a la derecha. Se puede acercar a la CPU, la memoria o la E/S con un toque, y usar la pantalla completa donde el navegador lo permite.
- Nuevo botón «Compartir» en la barra del editor: muestra un código QR para proyectar en clase, y al escanearlo se abre en el celular el mismo programa, ejemplo o misión. También se puede copiar el enlace. No hace falta cuenta ni servidor, porque el programa viaja dentro del enlace.
- Al escribir en el celular aparece una fila de teclas arriba del teclado: sugiere las instrucciones, los registros y las variables del programa que pueden ir donde está el cursor, y tiene a mano la coma, los corchetes y los demás símbolos.

### 22 de diciembre de 2026

- Nueva vista «Paso a paso» para el celular: el paso actual con su explicación, y los registros y la memoria cercana en grande. Los botones de ejecución están abajo, con su nombre. El diagrama completo sigue disponible en la misma pestaña.
- El [teclado](./io/devices/keyboard) se abre solo cuando el programa espera una tecla (`INT 6`), con teclas grandes y también en el celular. Se puede usar el teclado de la computadora, y al elegir una tecla se ve su código ASCII y dónde se guarda. La [pantalla](./io/devices/screen) tiene un nuevo diseño, con letra más grande y un cursor. Cada uno se muestra solo si el programa lo usa: el teclado con `INT 6` y la pantalla con `INT 7`.
- Nueva opción para elegir la [sintaxis del ensamblador](./computer/masm-nasm): MASM (la de siempre) o NASM, donde los datos de memoria van entre corchetes. Al cambiarla, el programa del editor, los ejemplos y las misiones se convierten automáticamente.

### 21 de diciembre de 2026

- Nuevo [DMA](./io/modules/dma) de 8 bits en las direcciones `60h` a `63h`: copia bloques de memoria con las señales `HOLD`/`HLDA` y avisa al terminar por la línea `IRQ3` del [PIC](./io/modules/pic). Nuevo ejemplo «Copiar con DMA».
- Nuevo [semáforo](./io/devices/traffic-light) en la dirección `50h` y nuevo [display de 7 segmentos](./io/devices/seven-segment) en la dirección `51h`, con sus ejemplos.

### 20 de septiembre de 2025

- Basado en la nueva versión de VonSim
