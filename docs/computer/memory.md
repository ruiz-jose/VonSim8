# Memoria principal

El simulador cuenta con una memoria principal de almacenamiento. Esta memoria cubre el espacio de direcciones `00h` hasta `FFh`. Se reparte así:

- **Vector de interrupciones** (`00h` hasta `07h`): guarda las direcciones de las rutinas de [interrupción](./cpu#interrupciones). Solo se reserva si el programa usa interrupciones (`INT`, `DIV` o el PIC).
- **Programa**: empieza en `00h`, o en `08h` si el programa usa interrupciones. Los datos se guardan a continuación del código. Con `ORG` se puede ubicar una rutina en otra dirección.
- **Rutinas del sistema**: la del teclado está en `C0h` y la de la pantalla, en `D0h`. Cada una se carga solo si el programa la usa (ver [llamadas al sistema](./cpu#llamadas-al-sistema)).
- **Pila**: ocupa el final de la memoria, desde `FEh`, y crece hacia las direcciones más bajas (ver [pila](./cpu#pila)).

Nótese que, al contrario que en el procesador Intel 8088, la memoria principal no está dividida en segmentos. Por eso, el programador debe tener cuidado de no sobrepasar los límites de la memoria ni que otros programas sobreescriban su código o datos.

## Cómo leer la memoria en pantalla

- **Dirección**: es la fila más la columna. La celda de la fila `10` y la columna `7` es la `17h`. Al pasar el puntero por una celda se marcan su fila y su columna, y arriba aparece su dirección.
- **Color**: azul para el código, verde para los datos, amarillo para la pila y fucsia para la E/S (vector de interrupciones y rutinas del sistema). Las celdas sin usar quedan apagadas.
- **Bloques**: los bytes de una misma instrucción, o de una misma variable, se dibujan unidos. En una variable de varios bytes, `+1`, `+2`… indican la distancia al primero.
- **IP y SP**: el marco rojo con la etiqueta `IP` marca la celda a la que apunta IP; el amarillo con la etiqueta `SP`, la celda a la que apunta SP.

Al hacer clic en una celda se abre una ventana con lo que guarda (por ejemplo, a qué instrucción pertenece y qué byte es) y su valor en binario, hexadecimal, decimal y ASCII. Los 8 bits aparecen en dos grupos de 4: cada grupo forma un dígito hexadecimal.
