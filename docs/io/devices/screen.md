# Pantalla

La pantalla es un dispositivo de salida que muestra caracteres. Es un módulo de E/S conectado directamente al bus en la dirección `52h` de la [memoria E/S](../modules/index), sin pasar por el [PIO](../modules/pio), así que no hace falta configurar nada.

La CPU no dibuja las letras: le manda a la pantalla el código [ASCII](../../reference/ascii) de un carácter por vez. La pantalla lo recibe en su puerto, lo guarda en su propia **memoria de video** y lo muestra. Es como un dictado: la CPU dicta letra por letra y la pantalla las anota en el pizarrón.

Hay dos formas de escribir en ella.

## Con `INT 7`

La [llamada al sistema](../../computer/cpu#llamadas-al-sistema) `INT 7` escribe un texto completo. Recibe dos parámetros:

- `AL`: longitud de la cadena a imprimir
- `BL`: dirección de memoria donde empieza la cadena

```vonsim
cadena db "Hola!"
mov BL, offset cadena
mov AL, 5
int 7
; Se imprime "Hola!" (sin las comillas) en la pantalla.
hlt
```

Al volver, `AL` queda en `0` y `BL` apunta a la celda que sigue al último carácter.

La rutina de `INT 7` está en la dirección `D0h` y es un bucle que lee cada carácter de la memoria y lo envía con [`OUT`](../../computer/instructions/out):

```vonsim
           push CL
           mov CL, AL       ; CL = caracteres que faltan
int7_loop: cmp CL, 0
           jz int7_end      ; no falta ninguno: termina
           mov AL, [BL]     ; lee un carácter de la memoria
           out 52h, AL      ; lo envía a la pantalla
           add BL, 1        ; pasa al siguiente
           sub CL, 1
           jmp int7_loop
int7_end:  mov AL, CL
           pop CL
           iret
```

## Con `OUT`

Un programa también puede hablar directamente con la pantalla, sin `INT 7`:

```vonsim
mov AL, 48h   ; código ASCII de la H
out 52h, AL   ; aparece en la pantalla
hlt
```

Si se lee la dirección `52h` con [`IN`](../../computer/instructions/in), se obtiene el último carácter enviado. El ejemplo «Letra por letra con OUT» del simulador recorre un texto de esta forma.

## Qué se ve

La pantalla aparece en la computadora solo si el programa usa `INT 7` o la dirección `52h`. Muestra el texto con un cursor donde se va a escribir el próximo carácter, el puerto `52h` con el último valor recibido y los últimos ocho caracteres de la memoria de video con su código ASCII.

Hay tres caracteres especiales:

- el carácter de retroceso (`BS`, 8 en decimal) borra el carácter previo;
- el carácter de salto de línea (`LF`, 10 en decimal) imprime, en efecto, un salto de línea — útil para no imprimir todo en una sola línea;
- el carácter de _form feed_ (`FF`, 12 en decimal) limpia la pantalla.

::: info E/S mapeada en memoria
En algunas computadoras, como las primeras PC, la memoria de video ocupa direcciones de la memoria principal: para mostrar una letra, la CPU la escribe ahí con `MOV`. Eso se llama _E/S mapeada en memoria_. VonSim8 usa _E/S aislada_: los dispositivos tienen sus propias direcciones, y solo se llega a ellas con `IN` y `OUT`.
:::
