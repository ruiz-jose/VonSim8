# Misiones y tutoriales

El **Centro de aprendizaje** se abre con el botón **Aprender**, el birrete de arriba a la derecha. Tiene tres pestañas: **Misiones** para practicar, **Tutoriales** para repasar la teoría y **Ayuda** para aprender a usar el simulador.

## Misiones

Una misión es un ejercicio que el simulador corrige solo. Están repartidas en ocho niveles:

| Nivel          | Temas                                 | Insignia             |
| :------------- | :------------------------------------ | :------------------- |
| Registros      | `MOV`, `ADD` e `INC` entre registros  | Manejo de registros  |
| Memoria        | Variables, direcciones y `[BL]`       | Variables en memoria |
| Saltos         | `CMP`, saltos condicionales y bucles  | Decisiones y bucles  |
| Pila           | `PUSH`, `POP`, `CALL` y `RET`         | Pila y subrutinas    |
| Interrupciones | `INT`, `IRET`, vector y dispositivos  | Interrupciones y E/S |
| Errores        | Programas con un error para corregir  | Detective de errores |
| Dibujo         | Bits, colores y pantalla de píxeles   | Artista de píxeles   |
| Binario        | Bytes de instrucciones, flags, saltos | Lector de bytes      |

1. Elegí una misión. La consigna aparece arriba del editor.
2. Escribí el programa. Si te trabás, tocá **Pista**.
3. Tocá **Verificar**. El simulador prueba el programa con varios juegos de datos, así que tiene que funcionar con cualquier valor, no solo con el del enunciado.

Si algo falla, dice con qué datos falló: cargalos en el programa y ejecutalo paso a paso para encontrar el error. Al cumplir todas las misiones de un nivel se gana su insignia.

### Encontrá el error

En el nivel **Errores** el programa ya está escrito, pero no hace lo que dice la consigna. Ejecutalo paso a paso, encontrá la instrucción equivocada, corregila en el editor y tocá **Verificar**. Alcanza con cambiar una o dos líneas, así que se resuelve cómodo en el celular. Al corregirlo, el simulador explica qué estaba mal.

| Misión                    | Tema                           |
| :------------------------ | :----------------------------- |
| La suma que no suma       | `MOV` y `ADD`                  |
| El resultado perdido      | Destino y origen en `MOV`      |
| El salto al revés         | Flag C y saltos condicionales  |
| El bucle que no termina   | Etiquetas y contador           |
| La pila desordenada       | Orden de `PUSH` y `POP`        |
| El mensaje que no aparece | Dirección y contenido, `INT 7` |

### Dibujo

En el nivel **Dibujo** se practica binario con la [pantalla de píxeles](../io/devices/pixel-display): cada bit prende un punto. La figura que hay que lograr se ve al lado de la consigna y, si algo no coincide, aparece también lo que dibujó tu programa.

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

El nivel **Binario** trabaja el [formato de las instrucciones](../encoding/encoding) y los [flags](../computer/cpu#flags). Se resuelve cambiando números. Si un byte está mal, el simulador dice qué parte revisar, pero no la respuesta.

| Misión                     | Tema                                     |
| :------------------------- | :--------------------------------------- |
| Un byte por instrucción    | Operación, destino y origen              |
| El dato va aparte          | Instrucciones de dos bytes               |
| ¿Qué programa es?          | Leer bytes y reconocer las instrucciones |
| La suma que da cero        | Flags `Z` y `C`                          |
| Dos positivos dan negativo | Flags `O` y `S`                          |
| ¿Salta o no salta?         | Saltos condicionales                     |

### Avance

Los niveles no están bloqueados: se puede empezar por cualquiera. Lo que escribas en una misión queda guardado, y al salir vuelve el programa que tenías antes.

Para dar una misión como tarea, abrila y [compartila](./share) con un código QR.

## Tutoriales

Son lecciones cortas sobre los componentes de la CPU, los registros y la memoria, con una pregunta al final.
