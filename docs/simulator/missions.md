# Temas y misiones

El botón **Aprender**, el birrete de arriba a la derecha, abre un camino con los siete temas de la materia, en el orden en que se dan. Arriba está siempre el paso que sigue: si no sabés por dónde ir, tocá **Empezar** o **Continuar**. También se abre desde **Mi camino**, en la barra del editor. Si recién empezás, el primer paso es [«Tu primer ciclo»](./#tu-primer-ciclo).

## Los temas

Todos los temas tienen los mismos cinco pasos:

1. **Mirá**: la idea, en corto y con algo para tocar.
2. **Probá**: un programa ya hecho, para ejecutar y mirar.
3. **Resolvé**: tres misiones que el simulador corrige solo.

| Tema                 | Mirá                                 | Probá                            | Resolvé                                                                   |
| :------------------- | :----------------------------------- | :------------------------------- | :------------------------------------------------------------------------ |
| Ciclo de instrucción | Tu primer ciclo                      | Ciclo de instrucción paso a paso | El dato va en la instrucción, Ir a buscar una variable, Sumar dos números |
| Formato binario      | De la instrucción a sus bytes        | Codificar un programa a mano     | Un byte por instrucción, El dato va aparte, ¿Qué programa es?             |
| Saltos y flags       | Cómo decide la CPU                   | Sumar si son iguales             | ¿Salta o no salta?, El mayor de dos, El salto al revés                    |
| Memoria y tablas     | Memoria RAM                          | Ciclo: indirecto con BL          | El tercer elemento, Intercambiar dos variables, Sumar una tabla           |
| Pila y subrutinas    | El último que entra, sale primero    | Pila: PUSH y POP                 | Intercambiar con la pila, Una subrutina, La pila desordenada              |
| Entrada y salida     | Cómo habla la CPU con un dispositivo | Semáforo                         | Las dos puntas, Semáforo de velocidad, La bandera                         |
| Interrupciones y DMA | Qué pasa cuando algo interrumpe      | Hola mundo                       | Un mensaje en pantalla, Tu propia interrupción, El mensaje que no aparece |

Mientras trabajás en un paso, arriba del editor se ve el tema y el número de paso, por ejemplo **Paso 2 de 5**. Al tocar esa franja se abre el tema. Al completar los cinco pasos se gana la insignia del tema.

Las demás misiones y programas están en cada tema, en **Para practicar más**. No hacen falta para avanzar. Si ya sabés qué buscás, usá la lupa de **Aprender**.

## Misiones

Una misión es un ejercicio que el simulador corrige solo.

1. Elegí una misión. La consigna aparece arriba del editor.
2. Escribí el programa. Si te trabás, tocá **Pista**.
3. Tocá **Verificar**. El simulador prueba el programa con varios juegos de datos, así que tiene que funcionar con cualquier valor, no solo con el del enunciado.

Si algo falla, dice con qué datos falló: cargalos en el programa y ejecutalo paso a paso para encontrar el error.

### Encontrá el error

En estas misiones el programa ya está escrito, pero no hace lo que dice la consigna. Ejecutalo paso a paso, encontrá la instrucción equivocada, corregila en el editor y tocá **Verificar**. Alcanza con cambiar una o dos líneas, así que se resuelve cómodo en el celular. Al corregirlo, el simulador explica qué estaba mal.

| Misión                    | Tema                           |
| :------------------------ | :----------------------------- |
| La suma que no suma       | `MOV` y `ADD`                  |
| El resultado perdido      | Destino y origen en `MOV`      |
| El salto al revés         | Flag C y saltos condicionales  |
| El bucle que no termina   | Etiquetas y contador           |
| La pila desordenada       | Orden de `PUSH` y `POP`        |
| El mensaje que no aparece | Dirección y contenido, `INT 7` |

### Dibujo

En las misiones de dibujo se practica binario con la [pantalla de píxeles](../io/devices/pixel-display): cada bit prende un punto. La figura que hay que lograr se ve al lado de la consigna y, si algo no coincide, aparece también lo que dibujó tu programa.

| Misión             | Tema                              |
| :----------------- | :-------------------------------- |
| Las dos puntas     | Qué píxel prende cada bit         |
| Medio marciano     | Completar una figura en espejo    |
| La bandera         | Colores: sumar luces              |
| La diagonal        | Duplicar un número corre sus bits |
| La suma en píxeles | Sumar en binario                  |
| Tu propio dibujo   | Dibujo libre, para compartir      |

Al terminar **Tu propio dibujo**, el botón **Compartir mi dibujo** muestra un código QR con tu programa.

### Binario

Estas misiones trabajan el [formato de las instrucciones](../encoding/encoding) y los [flags](../computer/cpu#flags). Se resuelven cambiando números. Si un byte está mal, el simulador dice qué parte revisar, pero no la respuesta.

| Misión                     | Tema                                     |
| :------------------------- | :--------------------------------------- |
| Un byte por instrucción    | Operación, destino y origen              |
| El dato va aparte          | Instrucciones de dos bytes               |
| ¿Qué programa es?          | Leer bytes y reconocer las instrucciones |
| La suma que da cero        | Flags `Z` y `C`                          |
| Dos positivos dan negativo | Flags `O` y `S`                          |
| ¿Salta o no salta?         | Saltos condicionales                     |

### Seguimiento

En las misiones de seguimiento no se escribe ningún programa: se completa una [tabla de seguimiento](#tabla-de-seguimiento) con lo que pasa en cada paso del [ciclo de instrucción](../instructioncycle/). Tocá **Completar la tabla** para abrirla. La misión se cumple al terminarla sin usar **Ver la respuesta**.

| Misión                       | Tema                                          |
| :--------------------------- | :-------------------------------------------- |
| El dato va en la instrucción | Búsqueda, dato inmediato y copia de registros |
| Ir a buscar una variable     | Dirección y dato: tres lecturas de la memoria |
| Guardar en la memoria        | Escribir una variable                         |
| La dirección está en BL      | Modo indirecto                                |
| El salto cambia IP           | Salto condicional                             |
| Sin ver los pasos            | La misma tabla, sin la operación de cada paso |

### Avance

Los temas no están bloqueados: se puede empezar por cualquiera, y los pasos se pueden hacer en otro orden. Las misiones cumplidas antes de que existiera el camino siguen contando. Lo que escribas en una misión queda guardado, y al salir vuelve el programa que tenías antes.

Para dar una misión como tarea, abrila y [compartila](./share) con un código QR.

## Tabla de seguimiento

Además de las misiones, la tabla se puede completar con cualquier programa: es la que se hace en papel, pero el simulador la corrige. En la computadora se abre con **Completar la tabla de seguimiento**, abajo del panel **Ciclo de instrucción**. En el celular, con el botón del mismo nombre, al final de **Paso a paso**.

1. Arriba se ve la memoria del programa: la dirección, la instrucción o la variable, y sus bytes. Debajo están los demás registros que usa el programa, que se completan solos.
2. En cada paso, tocá los registros que cambian (`IP`, `MAR`, `MBR` o `IR`) y escribí el valor nuevo en hexadecimal. Los que no cambian se dejan como están. Si no cambia ninguno, tocá **Ninguno cambia**.
3. Tocá **Comprobar**. Si hay un error, la celda queda marcada y aparece una explicación del paso, sin el valor. Después de dos intentos se puede pedir **Ver la respuesta**.

Al final dice cuántos pasos salieron bien en el primer intento. Si cerrás la tabla, al volver a abrirla con el mismo programa sigue donde quedó.

La tabla llega hasta `HLT` o hasta 60 pasos, y se detiene antes de `IN`, `INT` y otras instrucciones que dependen de dispositivos o interrupciones.

## Lecturas

**Componentes de la CPU** y **Registros de la CPU** son lecciones cortas con una pregunta al final. Están en el tema **Ciclo de instrucción**, en **Para practicar más**.
