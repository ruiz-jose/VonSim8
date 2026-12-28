# Usar en el celular

VonSim8 se puede usar entero desde el celular. Abajo hay tres pestañas: **Editor**, **Ejecutar** y **Configuración**. Los [ejemplos](./index#escribir-un-programa) y los [temas paso a paso](./missions), en **Mi camino**, están en la barra del editor. En **Más** están [compartir](./share), guardar en un archivo y el tamaño de la letra. El modo claro está en **Configuración**.

## Escribir

Al tocar el editor aparece una fila de teclas arriba del teclado:

- **Sugerencias**: las instrucciones, los registros, las variables o las etiquetas que pueden ir donde está el cursor. Después de `MOV`, por ejemplo, ofrece los registros y tus variables, y la coma se pone sola.
- **Símbolos**: deshacer, mover el cursor, coma, corchetes y dos puntos, sin cambiar de teclado.
- **`?`**: muestra la ficha «Explicame esta línea» de la instrucción donde está el cursor.
- **Listo**: cierra el teclado.

## Ejecutar paso a paso

La pestaña **Ejecutar** abre en **Paso a paso**. Muestra la instrucción, qué hace el paso actual, los registros y la parte de la memoria que se está usando. **Ver toda** muestra la memoria completa.

<img src="/images/simulador-celular.png" alt="Vista Paso a paso en el celular" width="280" />

Los botones están abajo:

- **Siguiente paso** avanza un paso y **Atrás** vuelve al anterior.
- **Fase** e **Instrucción** avanzan hasta el final de la fase o de la instrucción.
- **Final** ejecuta todo el programa y **Reiniciar** vuelve al principio.

El timer, el PIO, el handshake, la impresora, la pantalla, el semáforo, el display, la pantalla de píxeles, las llaves y las luces se ven en esta misma vista. El PIC y el DMA se ven en el **Diagrama**.

Si el programa espera una tecla (`INT 6` o `IN AL, 53h`), se abre el [teclado](../io/devices/keyboard) del simulador.

## Ver el diagrama completo

Girá el celular: acostado, el diagrama ocupa casi toda la pantalla y los botones quedan a la derecha. Al girar no se pierde el programa ni el paso en que estabas.

Abajo a la izquierda se elige qué parte ver: **Todo**, **CPU**, **Memoria** o **E/S** (si el programa usa dispositivos). También hay un botón de pantalla completa, si el navegador lo permite. En iPhone no aparece.
