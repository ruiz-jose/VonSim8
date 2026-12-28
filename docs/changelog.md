# Notas de versión

### 28 de diciembre de 2026

- **Aprender** ahora es un solo [camino de siete temas](./simulator/missions), en el orden de la materia. Cada tema tiene cinco pasos: **Mirá**, **Probá** y tres de **Resolvé**. Arriba está siempre el paso que sigue, y el editor muestra en cuál estás. Reemplaza a las pestañas de misiones, tutoriales y ayuda. Las misiones ya cumplidas siguen contando, y las insignias pasan a ser una por tema.
- Cinco explicaciones nuevas, cortas y para tocar: los bytes de una instrucción, cómo decide la CPU con los flags, la pila, los puertos y las interrupciones.
- Ejemplo nuevo, «Codificar un programa a mano», en el tema «Formato binario». Los ejemplos que le siguen en la lista corren un número.

### 27 de diciembre de 2026

- El simulador muestra menos opciones a quien recién empieza, y todo lo demás sigue a un toque. Las [misiones](./simulator/missions) sugieren cuál sigue y empiezan por los tres primeros niveles; los [ejemplos](./simulator/#escribir-un-programa), por los tres primeros temas. La [Configuración](./simulator/#configuracion) deja a la vista el modo claro, las animaciones y la velocidad, y agrupa el resto. En el [celular](./simulator/mobile), los botones del editor tienen su nombre, y compartir, guardar y el tamaño de la letra están en **Más**. Los enlaces y códigos QR ya compartidos funcionan igual.
- Nuevo recorrido inicial, [«Tu primer ciclo»](./simulator/#tu-primer-ciclo): quien entra por primera vez ve un solo botón, **Empezar**, y descubre de a poco la memoria, `IP`, `MAR`, `MBR`, `IR`, `AL` y la ALU. Al terminar, el simulador sugiere la próxima misión. Se puede saltear y repetir, y tiene su propio enlace para la clase.
- Nueva [tabla de seguimiento](./simulator/missions#tabla-de-seguimiento) para completar: en cada paso del ciclo se anota cuánto valen `IP`, `MAR`, `MBR` e `IR`, y el simulador marca los errores. Funciona con cualquier programa y tiene su propio nivel de misiones, [«Seguimiento»](./simulator/missions#seguimiento), con seis programas cortos.
- Dos niveles nuevos de misiones, con seis cada uno. En [«Dibujo»](./simulator/missions#dibujo) se practica binario en la pantalla de píxeles, con la figura a la vista, y el dibujo propio se comparte con un código QR. En [«Binario»](./simulator/missions#binario) se arman y se leen los bytes de las instrucciones, y se trabaja con los flags y los saltos.
- Nuevo nivel de [misiones «Encontrá el error»](./simulator/missions#encontra-el-error): seis programas cortos que fallan, para recorrer paso a paso y corregir. Tiene su propia insignia.

### 26 de diciembre de 2026

- `INC`, `DEC`, `NEG` y `NOT` usan en la memoria el [código de operación 15](./encoding/encoding#instrucciones-sin-codigo-unico-de-operacion), el mismo que muestra la documentación. Los programas funcionan igual: solo cambia el byte que se ve.
- La documentación describe el [ciclo](./instructioncycle/instructioncycle) de todas las instrucciones, con los pasos de `IN`, `OUT`, la pila, las subrutinas y las interrupciones. El [set de instrucciones en PDF](./computer/instructions/) ahora es el de VonSim8: antes era el de VonSim, de 16 bits. El buscador y los menús de la documentación están en español.
- Nuevo diseño del [PIO](./io/modules/pio) y de las [llaves y luces](./io/devices/switches-and-leds): se ven los 8 bits de cada puerto y una flecha indica si cada uno entra o sale. Si las llaves no llegan a `PA` o las luces no se prenden por la configuración de `CA` o `CB`, el PIO lo avisa. Las llaves y las luces muestran su valor también en hexadecimal y en decimal. En el celular, el PIO se ve en [Paso a paso](./simulator/mobile#ejecutar-paso-a-paso).
- Las llaves que se mueven con la simulación en pausa, entre un paso y otro, ahora llegan al programa. También las que se dejan puestas antes de ejecutar. En los dos casos la llave se movía en la pantalla, pero el programa leía el valor anterior.
- Nuevo diseño del [Handshake](./io/modules/handshake) y de la [impresora](./io/devices/printer): se lee qué significa cada bit de `STATE`, qué lleva cada cable y qué caracteres esperan en el _buffer_. Cada carácter viaja por el cable y se va marcando en el papel. En el celular, los dos se ven también en [Paso a paso](./simulator/mobile#ejecutar-paso-a-paso).
- En el celular, el [Timer](./io/modules/timer) también se ve en [Paso a paso](./simulator/mobile#ejecutar-paso-a-paso), sin tener que abrir el diagrama.

### 25 de diciembre de 2026

- Nuevo diseño del [Timer](./io/modules/timer): compara `CONT` con `COMP`, los muestra también en decimal, y una barra indica cuántos tics faltan para que avise por `IRQ0`. La aguja del reloj da una vuelta por cada tic.
- El simulador está en <%SITE_URL%>. La dirección anterior redirige a esta, también con los códigos QR y los enlaces ya compartidos, y trae el programa, el avance de las misiones y la configuración que tenías guardados en el navegador.
- Nueva barra inferior: la documentación, los atajos de teclado y «Reportar un error» tienen su nombre a la vista. Al tocar la versión se abren estas notas. El reporte de errores lleva siempre el programa que está escrito en el editor.
- La Configuración tiene una lista única con los 10 [dispositivos](./simulator/#dispositivos), agrupados y con su dirección. Los que usa el programa aparecen solos, con la marca «Lo usa tu programa». El interruptor deja cualquier otro siempre a la vista, y ahora se respeta al ejecutar y al abrir un ejemplo.

### 24 de diciembre de 2026

- Nuevo diseño de las [estadísticas de la CPU](./simulator/#que-se-ve-mientras-corre): la cuenta del CPI con sus números y un gráfico con los ciclos de cada instrucción. También en el celular.
- En la Configuración, el [PIO](./io/modules/pio) (llaves y luces) y el [Handshake](./io/modules/handshake) (impresora) se habilitan con el mismo interruptor que los demás dispositivos.
- La Configuración y el menú de la documentación ya no nombran la tecla F10, que no está en el simulador. La línea `IRQ1` del [PIC](./io/modules/pic) se activa con [cualquier tecla del teclado](./io/devices/keyboard#interrumpir-con-el-teclado).

### 23 de diciembre de 2026

- Nuevo logo, un chip con 8 patas, y nueva barra superior: los botones de ejecución están agrupados y el estado del programa se ve al lado del logo.
- El simulador y la documentación se pueden publicar en más de una dirección. El código QR y los enlaces de [Compartir](./simulator/share) usan siempre la dirección donde está abierto.
- Nuevo diseño del [editor](./simulator/#escribir-un-programa): los comentarios se leen completos, sin correr de costado; cada palabra tiene el color de su tipo, el mismo que en la memoria; y los botones están arriba, con su nombre.
- Funcionan los atajos `Ctrl+S` (guardar), `Ctrl+Shift+S` (guardar como) y `Ctrl+O` (abrir un archivo de la computadora). La lista de atajos (`F1`) ya no incluye los que no hacían nada.
- El [teclado](./io/devices/keyboard) ahora es un módulo de E/S con su propio puerto, `53h`. La rutina de `INT 6` toma la tecla de ahí con `IN`, y en el diagrama se ve viajar su código hasta la CPU. Antes usaba las direcciones `30h` y `32h`, que son del [PIO](./io/modules/pio): por eso no se podía usar junto con las llaves y las luces, y ahora sí. Los programas con `INT 6` se escriben igual. También se puede leer una tecla sin `INT 6`, como en el ejemplo nuevo «Leer una tecla con IN», o desde la rutina que atiende la interrupción del teclado.
- La [pantalla](./io/devices/screen) ahora es un módulo de E/S con su propio puerto, `52h`. La rutina de `INT 7` le envía los caracteres de a uno con `OUT`, y la pantalla los guarda en su memoria de video y los muestra. En el diagrama se ve viajar cada letra desde la CPU. Antes la rutina copiaba el texto en la memoria principal, a partir de `E8h`: esa zona quedó libre y los textos pueden tener más de 19 caracteres. Los programas con `INT 7` se escriben igual. También se puede escribir en la pantalla sin `INT 7`, como en el ejemplo nuevo «Letra por letra con OUT».
- El ciclo de instrucción de `OUT` muestra siempre su último paso, el envío del dato al puerto. Antes aparecía solo con el PIO, y mientras tanto el panel decía «Escribiendo en la memoria».
- La rutina de pantalla (`INT 7`, en `D0h`) usa `ADD BL, 1` en lugar de `INC`, y `SUB CL, 1` en lugar de `DEC`.
- Se corrigió la [codificación binaria](./encoding/encoding) de los saltos condicionales y de `CALL` en la documentación, para que coincida con los bytes que genera el simulador.
- `INT`, `HLT`, `RET`, `IRET`, `CLI`, `STI`, `IN`, `OUT`, `PUSH` y `POP` tienen códigos binarios nuevos, ordenados por grupo: 12 para saltos e `INT`, 13 para las que no llevan operandos y 14 para E/S y pila. La documentación y el simulador muestran los mismos, y ya no hay choques como el de `INT 6` con `MOV CL, 6`. `MUL` y `DIV` pasaron al grupo 13. Los programas funcionan igual: solo cambian los bytes que se ven en memoria.
- La documentación tiene una sección nueva, [Usar el simulador](./simulator/), que incluye el uso [en el celular](./simulator/mobile), cómo [compartir programas](./simulator/share) y las [misiones](./simulator/missions).
- Nueva [pantalla de píxeles](./io/devices/pixel-display) de 8×8 en las direcciones `70h` a `78h`, para dibujar: cada fila es un puerto y cada bit, un píxel, con 7 colores. Cuatro ejemplos nuevos: «Un píxel que se mueve», «Dibujar la letra A», «Dibujar una carita» y «Un corazón que late».
- Los programas que usan `OUT DL, AL` también muestran solos los dispositivos que necesitan.
- La rutina de teclado (`INT 6`) y la de pantalla (`INT 7`), con su dirección en el vector de interrupciones, se cargan en memoria solo si el programa las usa.
- Con el celular acostado, el diagrama completo ocupa casi toda la pantalla, con los botones de ejecución a la derecha. Se puede acercar a la CPU, la memoria o la E/S con un toque, y usar la pantalla completa donde el navegador lo permite.
- Nuevo botón «Compartir» en la barra del editor: muestra un código QR para proyectar en clase, y al escanearlo se abre en el celular el mismo programa, ejemplo o misión. También se puede copiar el enlace. No hace falta cuenta ni servidor, porque el programa viaja dentro del enlace.
- Al escribir en el celular aparece una fila de teclas arriba del teclado: sugiere las instrucciones, los registros y las variables del programa que pueden ir donde está el cursor, y tiene a mano la coma, los corchetes y los demás símbolos.

### 22 de diciembre de 2026

- Nuevas instrucciones [`MUL`](./computer/instructions/mul) y [`DIV`](./computer/instructions/div). El producto se guarda en dos registros, `DL` y `AL`. Dividir por cero dispara la interrupción `0`. Nuevos ejemplos «Multiplicar con MUL» y «División por cero».
- Nuevo diseño de la [memoria](./computer/memory#como-leer-la-memoria-en-pantalla) y de la [CPU](./computer/cpu#como-leer-la-cpu-en-pantalla). En la memoria, cada tipo de contenido tiene su color y los bytes de una misma instrucción se dibujan unidos. En la ALU se ven los datos que entran, la operación y el resultado.
- Al hacer clic en un registro o en una celda de memoria se abre una ventana con su función o lo que guarda, y su valor bit por bit.
- El panel de ejemplos está ordenado por temas, tiene un buscador y dice en una línea qué hace cada programa.
- El Panel Pila empieza oculto. Se activa en Configuración → Panel Pila.
- Mientras corre la rutina de `INT 6` o de `INT 7`, la marca del editor queda en la línea del `INT` y un aviso dice qué rutina se ejecuta.
- Nueva vista «Paso a paso» para el celular: el paso actual con su explicación, y los registros y la memoria cercana en grande. Los botones de ejecución están abajo, con su nombre. El diagrama completo sigue disponible en la misma pestaña.
- El [teclado](./io/devices/keyboard) se abre solo cuando el programa espera una tecla (`INT 6`), con teclas grandes y también en el celular. Se puede usar el teclado de la computadora, y al elegir una tecla se ve su código ASCII y dónde se guarda. La [pantalla](./io/devices/screen) tiene un nuevo diseño, con letra más grande y un cursor. Cada uno se muestra solo si el programa lo usa: el teclado con `INT 6` y la pantalla con `INT 7`.
- Nueva opción para elegir la [sintaxis del ensamblador](./computer/masm-nasm): MASM (la de siempre) o NASM, donde los datos de memoria van entre corchetes. Al cambiarla, el programa del editor, los ejemplos y las misiones se convierten automáticamente.

### 21 de diciembre de 2026

- Nuevo [DMA](./io/modules/dma) de 8 bits en las direcciones `60h` a `63h`: copia bloques de memoria con las señales `HOLD`/`HLDA` y avisa al terminar por la línea `IRQ3` del [PIC](./io/modules/pic). Nuevo ejemplo «Copiar con DMA».
- Nuevo [semáforo](./io/devices/traffic-light) en la dirección `50h` y nuevo [display de 7 segmentos](./io/devices/seven-segment) en la dirección `51h`, con sus ejemplos.

### 8 al 12 de diciembre de 2026

- Nuevas [misiones](./simulator/missions) con verificación automática, mapa de niveles e insignias. Junto con los tutoriales y la ayuda, forman el Centro de aprendizaje.
- Nueva ficha «Explicame esta línea» en el editor.
- Modo claro, y un color para cada tipo de contenido: código, datos, pila y E/S.
- Nuevo panel «Interrupción paso a paso», que sigue cada interrupción por hardware a través del [PIC](./io/modules/pic#verlo-en-el-simulador).
- Al abrir un ejemplo se muestran los dispositivos que usa.

### 26 de noviembre al 7 de diciembre de 2026

- El panel del [ciclo de instrucción](./instructioncycle/) muestra dos fases, búsqueda y ejecución, y explica cada paso. Nuevo modo «Practicar».
- Nuevos botones «Fase» y «Retroceder».
- Nueva guía «Primeros pasos» y errores del ensamblador más claros, con una pista para corregirlos.
- La [memoria de control y el secuenciador](./computer/cpu/control-memory) muestran cada microinstrucción y sus señales.
- La memoria muestra las instrucciones y las etiquetas del programa, y el vector de interrupciones, a qué rutina apunta cada celda.
- Los programas terminan con [`HLT`](./computer/instructions/hlt). Se quitó la rutina de fin de `INT 5`.

### 20 de septiembre de 2025

- Basado en la nueva versión de VonSim
