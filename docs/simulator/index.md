# Usar el simulador

VonSim8 funciona en el navegador, sin instalar nada: <%SITE_URL%>. En la computadora, el editor está a la izquierda y la CPU, la memoria y los dispositivos, a la derecha. En el celular cambia la distribución: mirá [Usar en el celular](./mobile).

![VonSim8 en la computadora, con el ejemplo del semáforo en marcha](/images/simulador-compu.png)

## Tu primer ciclo

La primera vez que se abre el simulador aparece un solo botón, **Empezar**. Abre un recorrido de unos 10 minutos, pensado para el celular, que muestra qué hace la CPU con `MOV AL, 5` y `ADD AL, 3`. Cada registro se presenta recién cuando hace falta. Al final hay que predecir tres pasos y completar una tabla corta, y el simulador propone el paso que sigue.

- **Para saltearlo**: tocá **Ir directo al simulador**. No vuelve a aparecer.
- **Para seguir después**: si se cierra a la mitad, retoma donde había quedado.
- **Para repetirlo**: es el primer paso del tema **Ciclo de instrucción**, en [**Aprender**](./missions) (el birrete de arriba a la derecha).
- **Para la clase**: el enlace <%SITE_URL%#g=primer-ciclo> lo abre siempre, también a quienes ya usaron el simulador.

El recorrido no toca el programa del editor.

Para aprender a usar los botones, abrí **Aprender**, tocá el signo de pregunta y elegí **Primeros pasos**: es una guía que ejecuta un programa corto con vos.

## Escribir un programa

El programa se escribe en [lenguaje ensamblador](../computer/assembly) y se ensambla solo mientras escribís. Abajo a la derecha del editor se ve si hay errores: al hacer clic en ese indicador, el cursor va a la primera línea con error, que incluye una pista para corregirla.

- **Colores**: cada instrucción tiene el color de su tipo, el mismo que usa la memoria. Azul para las de cálculo, copia y salto; amarillo para las de pila; fucsia para las de E/S. Las variables van en verde, las etiquetas en violeta y los registros en naranja.
- **Comentarios**: los que ocupan toda la línea se ven como una nota, y si la primera línea del programa es un comentario, es el título. Lo que no entra en el ancho sigue en el renglón de abajo.
- **Explicame esta línea**: al pasar el mouse por una instrucción aparece una ficha con lo que hace, lo que cambia y un ejemplo.
- **Guardar**: guarda el programa como archivo en la computadora. Aunque no lo uses, lo que escribís queda guardado en el navegador.
- **Ejemplos**: el botón verde abre programas de ejemplo agrupados en 9 temas, con un buscador por nombre, tema o instrucción (por ejemplo, `CALL`). Al principio se ven los tres primeros temas; **Ver 6 temas más** muestra el resto, y el buscador busca siempre en todos. Desde ahí también se abre un archivo de la computadora.
- **Compartir**: muestra un código QR con el programa. Mirá [Compartir programas](./share).
- **Mi camino**: abre los [temas paso a paso](./missions), con explicaciones, programas y misiones que se corrigen solas.

## Ejecutar

| Botón       |     Tecla      | Qué hace                                         |
| :---------- | :------------: | :----------------------------------------------- |
| Retroceder  | `Shift` + `F7` | Vuelve al paso anterior                          |
| Ciclo       |      `F7`      | Avanza un paso del ciclo de instrucción          |
| Fase        |      `F6`      | Avanza hasta el final de la búsqueda o ejecución |
| Instrucción |      `F8`      | Ejecuta una instrucción completa                 |
| Final       |      `F4`      | Ejecuta hasta el final del programa              |
| Reiniciar   |      `F9`      | Detiene el programa y vuelve al principio        |

Mientras el programa corre, el botón que lo puso en marcha sirve para pausarlo, y también la barra espaciadora.

Durante una [llamada al sistema](../computer/cpu#llamadas-al-sistema) (`INT 6` o `INT 7`), la marca del editor queda en la línea del `INT` y un aviso dice qué rutina se está ejecutando.

El estado del programa (detenido, ejecutando o pausado) se ve arriba, al lado del logo.

## Atajos del editor

|        Tecla         | Qué hace                         |
| :------------------: | :------------------------------- |
|      `Ctrl+S`        | Guarda el programa               |
|   `Ctrl+Shift+S`     | Lo guarda con otro nombre        |
|      `Ctrl+O`        | Abre un archivo de la computadora |
| `Ctrl+Z` / `Ctrl+Y`  | Deshace / rehace                 |
|      `Ctrl+F`        | Busca en el programa             |
|        `F1`          | Muestra todos los atajos         |

## Qué se ve mientras corre

- **Ciclo de instrucción**: este panel describe cada paso del [ciclo](../instructioncycle/). Con **Practicar**, antes de mostrar cada paso pregunta qué hizo la CPU y lleva la cuenta de los aciertos.
- **CPU y memoria**: al hacer clic en un registro o en una celda se abre una ventana que dice para qué sirve o qué guarda, con su valor en binario, hexadecimal, decimal y ASCII. Más detalles en [CPU](../computer/cpu#como-leer-la-cpu-en-pantalla) y [Memoria principal](../computer/memory#como-leer-la-memoria-en-pantalla).
- **Dispositivos**: aparecen solos cuando el programa los usa. No hace falta activarlos antes.
- **Estadísticas de la CPU**: se activa en **Configuración**. Escribe la cuenta del CPI (ciclos ÷ instrucciones) y dibuja una columna por instrucción, con sus ciclos de búsqueda y de ejecución. En el celular se ve en **Paso a paso**.

## Configuración

Se abre con el engranaje de arriba a la derecha; en el celular, es una pestaña. Arriba está lo que más se usa: **Modo claro**, **Animaciones** y **Velocidad de simulación**. Lo demás está en tres grupos, que se abren al tocarlos: **Qué se muestra**, **Dispositivos** y **Más opciones**.

| Opción                    | Dónde está     | Para qué sirve                                                                                            |
| :------------------------ | :------------- | :-------------------------------------------------------------------------------------------------------- |
| Modo claro                | (a la vista)   | Fondo blanco, para el proyector o una sala con mucha luz                                                  |
| Animaciones y velocidad   | (a la vista)   | Ver viajar los datos por los buses, más lento o más rápido                                                |
| Panel Pila                | Qué se muestra | Mostrar la [pila](../computer/cpu#pila) con el tope arriba, si el programa la usa. Está oculto al empezar |
| Interrupción paso a paso  | Qué se muestra | Seguir los pasos de una interrupción por hardware con el [PIC](../io/modules/pic#verlo-en-el-simulador)   |
| Valores en los buses      | Qué se muestra | Mostrar el dato que viaja en cada animación                                                               |
| Explicame esta línea      | Qué se muestra | Activar o desactivar la ficha del editor                                                                  |
| Estadísticas de la CPU    | Qué se muestra | Ver los ciclos de cada instrucción y el CPI                                                               |
| Banderas                  | Qué se muestra | Elegir qué flags se ven en la ALU                                                                         |
| Frecuencia del Timer      | Dispositivos   | Cambiar cada cuánto hace tic el [reloj](../io/devices/clock). Aparece si el timer está a la vista         |
| Velocidad de impresión    | Dispositivos   | Cambiar cuánto tarda la [impresora](../io/devices/printer) con cada carácter                              |
| Lista de dispositivos     | Dispositivos   | Ver qué dispositivos usa el programa y dejar otros siempre a la vista                                     |
| Sintaxis del ensamblador  | Más opciones   | Elegir entre [MASM y NASM](../computer/masm-nasm)                                                         |
| Restablecer configuración | Más opciones   | Volver a los valores iniciales                                                                            |

### Dispositivos

La lista muestra todos los [dispositivos de E/S](../io/index) con su dirección. Los que usa el programa aparecen solos en la computadora y tienen la marca **Lo usa tu programa**: no hace falta configurar nada.

El interruptor de los demás sirve para dejar un dispositivo siempre a la vista, aunque el programa no lo use, por ejemplo para mostrarlo en clase. El [timer](../io/modules/timer) necesita el [PIC](../io/modules/pic): al prender el timer se prende también el PIC. Para cambiar los interruptores, la ejecución tiene que estar detenida.

La configuración, el programa del editor y el avance en las misiones se guardan en el navegador. Si cambiás de computadora o de navegador, empezás de nuevo.

## Barra inferior

Desde la barra de abajo (en el celular, en la pestaña **Configuración**) se abren esta documentación, la lista de atajos de teclado y **Reportar un error**, que prepara un informe en GitHub con el programa del editor. Al tocar la versión se ven las [notas de versión](../changelog).
