# Memoria principal

El simulador cuenta con una memoria principal de almacenamiento. Esta memoria cubre el espacio de direcciones `00h` hasta `FFh`. Ciertas direcciones (`10h` hasta `9Fh`) está reservada para el usuario: aquí se almacenan los programas y datos. La parte más alta (`A0h` hasta `FFh`) está reservada para un sistema operativo que permite al usuario interactuar con varios dispositivos (ver [llamadas al sistema](./cpu#llamadas-al-sistema)).

Nótese que, al contrario que en el procesador Intel 8088, la memoria principal no está dividida en segmentos. Por eso, el programador debe tener cuidado de no sobrepasar los límites de la memoria ni que otros programas sobreescriban su código o datos.

## Cómo leer la memoria en pantalla

- **Dirección**: es la fila más la columna. La celda de la fila `10` y la columna `7` es la `17h`. Al pasar el puntero por una celda se marcan su fila y su columna, y arriba aparece su dirección.
- **Color**: azul para el código, verde para los datos, amarillo para la pila y fucsia para la E/S (vector de interrupciones y rutinas del sistema). Las celdas sin usar quedan apagadas.
- **Bloques**: los bytes de una misma instrucción, o de una misma variable, se dibujan unidos. En una variable de varios bytes, `+1`, `+2`… indican la distancia al primero.
- **IP y SP**: el marco rojo con la etiqueta `IP` marca la celda a la que apunta IP; el amarillo con la etiqueta `SP`, la celda a la que apunta SP.

Al hacer clic en una celda se abre una ventana con lo que guarda (por ejemplo, a qué instrucción pertenece y qué byte es) y su valor en binario, hexadecimal, decimal y ASCII. Los 8 bits aparecen en dos grupos de 4: cada grupo forma un dígito hexadecimal.
