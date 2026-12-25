# Usar el simulador

VonSim8 funciona en el navegador, sin instalar nada: <%SITE_URL%>. En la computadora, el editor está a la izquierda y la CPU, la memoria y los dispositivos, a la derecha. En el celular cambia la distribución: mirá [Usar en el celular](./mobile).

Si es la primera vez, abrí el **Centro de aprendizaje** (el botón **Aprender**, con un birrete, arriba a la derecha), pestaña **Ayuda**, y elegí **Primeros pasos**: es una guía que ejecuta un programa corto con vos.

## Escribir un programa

El programa se escribe en [lenguaje ensamblador](../computer/assembly) y se ensambla solo mientras escribís. Abajo a la derecha del editor se ve si hay errores: al hacer clic en ese indicador, el cursor va a la primera línea con error, que incluye una pista para corregirla.

- **Colores**: cada instrucción tiene el color de su tipo, el mismo que usa la memoria. Azul para las de cálculo, copia y salto; amarillo para las de pila; fucsia para las de E/S. Las variables van en verde, las etiquetas en violeta y los registros en naranja.
- **Comentarios**: los que ocupan toda la línea se ven como una nota, y si la primera línea del programa es un comentario, es el título. Lo que no entra en el ancho sigue en el renglón de abajo.
- **Explicame esta línea**: al pasar el mouse por una instrucción aparece una ficha con lo que hace, lo que cambia y un ejemplo.
- **Ejemplos**: el botón verde abre programas de ejemplo agrupados en 8 temas, con un buscador por nombre, tema o instrucción (por ejemplo, `CALL`). Desde ahí también se abre un archivo de la computadora.
- **Compartir**: muestra un código QR con el programa. Mirá [Compartir programas](./share).
- **Misiones**: abre los [ejercicios con verificación automática](./missions).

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

## Qué se ve mientras corre

- **Ciclo de instrucción**: este panel describe cada paso del [ciclo](../instructioncycle/). Con **Practicar**, antes de mostrar cada paso pregunta qué hizo la CPU y lleva la cuenta de los aciertos.
- **CPU y memoria**: al hacer clic en un registro o en una celda se abre una ventana que dice para qué sirve o qué guarda, con su valor en binario, hexadecimal, decimal y ASCII. Más detalles en [CPU](../computer/cpu#como-leer-la-cpu-en-pantalla) y [Memoria principal](../computer/memory#como-leer-la-memoria-en-pantalla).
- **Dispositivos**: aparecen solos cuando el programa los usa. No hace falta activarlos antes.
- **Estadísticas de la CPU**: se activa en **Configuración**. Escribe la cuenta del CPI (ciclos ÷ instrucciones) y dibuja una columna por instrucción, con sus ciclos de búsqueda y de ejecución.

## Configuración

Se abre con el engranaje de arriba a la derecha. Estas son las opciones que más se usan en clase:

| Opción                    | Para qué sirve                                                                                            |
| :------------------------ | :-------------------------------------------------------------------------------------------------------- |
| Modo claro                | Fondo blanco, para el proyector o una sala con mucha luz                                                  |
| Sintaxis del ensamblador  | Elegir entre [MASM y NASM](../computer/masm-nasm)                                                         |
| Animaciones y velocidad   | Ver viajar los datos por los buses, más lento o más rápido                                                |
| Panel Pila                | Mostrar la [pila](../computer/cpu#pila) con el tope arriba, si el programa la usa. Está oculto al empezar |
| Interrupción paso a paso  | Seguir los pasos de una interrupción por hardware con el [PIC](../io/modules/pic#verlo-en-el-simulador)   |
| Valores en los buses      | Mostrar el dato que viaja en cada animación                                                               |
| Explicame esta línea      | Activar o desactivar la ficha del editor                                                                  |
| Dispositivos              | Ver qué dispositivos usa el programa y dejar otros siempre a la vista                                     |
| Restablecer configuración | Volver a los valores iniciales                                                                            |

### Dispositivos

La lista muestra todos los [dispositivos de E/S](../io/index) con su dirección. Los que usa el programa aparecen solos en la computadora y tienen la marca **Lo usa tu programa**: no hace falta configurar nada.

El interruptor de los demás sirve para dejar un dispositivo siempre a la vista, aunque el programa no lo use, por ejemplo para mostrarlo en clase. El [timer](../io/modules/timer) necesita el [PIC](../io/modules/pic): al prender el timer se prende también el PIC. Para cambiar los interruptores, la ejecución tiene que estar detenida.

La configuración, el programa del editor y el avance en las misiones se guardan en el navegador. Si cambiás de computadora o de navegador, empezás de nuevo.
