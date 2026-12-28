// Ejemplos de programas para VonSim
import { ejemplosBinario } from "./binary-examples";
import { ejemplosCiclo } from "./cycle-examples";
import { ejemplosMulDiv } from "./muldiv-examples";
import { ejemplosPila } from "./stack-examples";

export const ejemplos = [
  {
    nombre: "Ciclo de instrucción paso a paso",
    filename: "ciclo_instruccion.asm",
    contenido: `; Ejemplo guiado: el ciclo de instrucción paso a paso
;
; Cómo usarlo:
;  - Tocá «Ciclo» (en el celular, «Siguiente paso») para avanzar UN ciclo.
;  - Cada paso muestra qué registro cambia y por qué.
;  - Lo que cambió en el último paso queda marcado: registros en ámbar,
;    celdas de memoria en celeste.
;
; Toda instrucción empieza igual, con la BÚSQUEDA (3 ciclos):
;   1. MAR ← IP       la CPU indica qué celda de memoria quiere leer
;   2. MBR ← read     la memoria devuelve el byte e IP avanza
;   3. IR ← MBR       el byte pasa a IR y el decodificador sabe qué hacer
; Después viene la EJECUCIÓN: cada instrucción hace pasos distintos.

x DB 3          ; variable x: mirá en la memoria la celda con la etiqueta "x"
y DB 0          ; variable y: acá se va a guardar el resultado

; 1) Dato inmediato: el 5 viene dentro de la instrucción.
;    En la ejecución, la CPU lee un byte más (el 5) y lo copia a AL.
MOV AL, 5

; 2) Dato en memoria: la instrucción trae la DIRECCIÓN de x, no su valor.
;    Fijate en "MAR ← MBR": la dirección leída pasa a MAR para buscar el dato.
;    Al final, la ALU suma AL + x y actualiza los flags.
ADD AL, x

; 3) Escribir en memoria: el resultado de AL se guarda en y.
;    Mirá cómo cambia la celda "y" en el último paso (write).
MOV y, AL

; 4) HLT: solo la búsqueda y la CPU se detiene.
HLT`,
  },
  ...ejemplosCiclo,
  ...ejemplosBinario,
  ...ejemplosPila,
  ...ejemplosMulDiv,
  {
    nombre: "Sumador simple",
    filename: "sumador.asm",
    contenido: `; Ejemplo guiado: sumar dos variables, z = x + y
;
; La ALU no suma dos celdas de memoria entre sí: primero hay que traer
; un dato a un registro (AL), sumarle el otro y guardar el resultado.
;
; Tocá «Instrucción» para avanzar de a una y mirá:
; - el registro AL: primero vale 3 y después 5;
; - la celda "z" de la memoria: al final cambia de 0 a 5.

x DB 3          ; primer número
y DB 2          ; segundo número
z DB 0          ; acá se guarda el resultado

MOV AL, x       ; AL ← x: trae el 3 de la memoria
ADD AL, y       ; AL ← AL + y: 3 + 2 = 5
MOV z, AL       ; z ← AL: guarda el 5 en la memoria
HLT             ; fin del programa`,
  },
  {
    nombre: "Sumar si son iguales",
    filename: "sumarsiiguales.asm",
    contenido: `; Ejemplo guiado: sumar solo si dos números son iguales
;
; En un lenguaje de alto nivel sería:  si (x == y) entonces y = y + x
;
; ¿Cómo sabe la CPU si son iguales? Los resta: si x - y da 0, son iguales
; y el flag Z queda en 1. JZ salta solamente cuando Z = 1.
;
; Tocá «Instrucción» y mirá el flag Z después de SUB: como 1 - 2 no da 0,
; Z = 0, JZ no salta y no se suma nada.
; Probá cambiar "y" a 1: ahora Z = 1, JZ salta a EsIgual e "y" pasa a valer 2.

x DB 1
y DB 2          ; si es igual a x, acá queda la suma

         MOV AL, x
         SUB AL, y      ; AL ← x - y: si da 0, el flag Z queda en 1
         JZ EsIgual     ; ¿Z = 1? Son iguales: salta a sumar
         JMP Fin        ; son distintos: saltea la suma
EsIgual: MOV DL, x      ; trae x otra vez, porque SUB cambió AL
         ADD y, DL      ; y ← y + x
Fin:     HLT`,
  },
  {
    nombre: "Sumar si es menor",
    filename: "sumarsimenor.asm",
    contenido: `; Ejemplo guiado: sumar solo si un número es menor que otro
;
; En un lenguaje de alto nivel sería:  si (x < y) entonces z = x + y
;
; CMP hace la resta AL - y, pero no guarda el resultado: solo cambia los flags.
; Si AL es menor que y, la resta "pide prestado" y el flag C queda en 1.
; Por eso, después de CMP, JC significa "saltar si es menor"
; (para números sin signo).
;
; Tocá «Instrucción» y mirá el flag C después de CMP: 2 es menor que 3, así que
; C = 1, JC salta a EsMenor y z queda en 5.
; Probá cambiar "x" a 4: C = 0, JC no salta y z sigue en 0.

x DB 2
y DB 3
z DB 0          ; acá se guarda la suma, si corresponde

          MOV AL, x
          CMP AL, y     ; compara x con y: AL no cambia, los flags sí
          JC EsMenor    ; ¿C = 1? x es menor: salta a sumar
          JMP Fin       ; x es mayor o igual: saltea la suma
EsMenor:  ADD AL, y     ; AL ← x + y
          MOV z, AL     ; guarda la suma en z
Fin:      HLT`,
  },
  {
    nombre: "Bucle con condición",
    filename: "bucle_condicion.asm",
    contenido: `; Ejemplo guiado: un bucle que suma los números del 1 al 9
;
; En un lenguaje de alto nivel sería:
;   mientras (x < 10):  suma = suma + x;  x = x + 1
;
; El bucle tiene tres partes: la condición (CMP y JC), el cuerpo (la suma)
; y el JMP que vuelve a la condición. Se repite mientras x sea menor que 10.
;
; Tocá «Instrucción» y mirá las celdas "x" y "suma" en cada vuelta.
; Al final, x vale 10 (0Ah) y suma vale 45 (2Dh).

x     DB 1      ; número que se va a sumar en cada vuelta
suma  DB 0      ; acá se acumula el total

Condicion:  CMP x, 10       ; compara x con 10: si x es menor, C = 1
            JC Bucle        ; x < 10: da otra vuelta
            JMP FinBucle    ; x llegó a 10: sale del bucle
Bucle:      MOV BL, x       ; trae x a un registro para poder sumarlo
            ADD suma, BL    ; suma ← suma + x
            ADD x, 1        ; pasa al número siguiente
            JMP Condicion   ; vuelve a preguntar
FinBucle:   HLT`,
  },
  {
    nombre: "Máximo de un vector",
    filename: "maximo_vector.asm",
    contenido: `; Ejemplo guiado: encontrar el número más grande de un vector
;
; Un vector son varios datos en celdas seguidas de la memoria. Para
; recorrerlo, BL guarda la DIRECCIÓN del elemento actual y [BL] es su VALOR:
; al sumar 1 a BL, se pasa al elemento siguiente.
;
;   BL = dirección del elemento actual    AL  = su valor
;   CL = cuántos elementos ya se miraron  max = el mayor hasta ahora
;
; Tocá «Instrucción» y mirá la celda "max": cambia a 5 y después a 10 (0Ah).
; Los demás números no son mayores que 10, así que ahí queda.

max     DB 0                              ; el mayor encontrado hasta ahora
vector  DB 5, 2, 10, 4, 5, 0, 4, 8, 1, 9  ; 10 elementos

            MOV CL, 0               ; todavía no se miró ninguno
            MOV BL, OFFSET vector   ; BL apunta al primer elemento
Condicion:  CMP CL, 10              ; ¿ya se miraron los 10?
            JC Bucle                ; CL < 10: quedan elementos
            JMP FinBucle            ; se miraron todos: termina
Bucle:      MOV AL, [BL]            ; AL ← valor del elemento actual
            CMP AL, max             ; lo compara con el mayor hasta ahora
            JC Proximo              ; es menor que max: no hay que cambiarlo
            MOV max, AL             ; si no, es el nuevo máximo
Proximo:    ADD BL, 1               ; BL apunta al elemento siguiente
            ADD CL, 1               ; un elemento más ya mirado
            JMP Condicion           ; vuelve a preguntar
FinBucle:   HLT`,
  },
  {
    nombre: "Hola mundo",
    filename: "holamundo.asm",
    contenido: `; Ejemplo guiado: mostrar un texto en la pantalla con INT 7
;
; INT 7 es un servicio del sistema que escribe en la pantalla.
; Antes de llamarlo hay que dejarle dos datos en los registros:
;   BL = dirección donde empieza el texto    AL = cantidad de caracteres
;
; Tocá «Final» para ejecutarlo y mirá la pantalla.
; En la memoria, cada letra ocupa una celda con su código ASCII (H = 48h).
; Probá cambiar el texto: acordate de cambiar también la cantidad en AL.

cadena DB "Hola!"       ; 5 caracteres, uno por celda

MOV BL, OFFSET cadena   ; BL ← dirección de la primera letra
MOV AL, 5               ; AL ← cantidad de caracteres a mostrar
INT 7                   ; muestra el texto en la pantalla
HLT`,
  },
  {
    nombre: "Letra por letra con OUT",
    filename: "pantalla_out.asm",
    contenido: `; Ejemplo guiado: escribir en la pantalla con OUT, sin INT 7
;
; La pantalla es un módulo de E/S. La CPU le manda un carácter por vez
; al puerto 52h, y la pantalla lo guarda en su memoria y lo dibuja.
; INT 7 hace lo mismo con un bucle que ya viene escrito.
;
; Ejecutalo con «Instrucción» (de a una) y seguí el camino de la letra:
; memoria, AL, puerto 52h y pantalla.
; Probá cambiar "Hola" por otra palabra de 4 letras.

texto DB "Hola"             ; una letra por celda

        MOV BL, OFFSET texto ; BL ← dirección de la primera letra
        MOV CL, 4            ; CL ← letras que faltan mandar
enviar: MOV AL, [BL]         ; AL ← una letra de la memoria
        OUT 52h, AL          ; la manda a la pantalla: ¡aparece!
        ADD BL, 1            ; pasa a la letra siguiente
        SUB CL, 1            ; falta una menos
        JNZ enviar           ; si quedan letras, repite
        HLT`,
  },
  {
    nombre: "Leer una tecla con IN",
    filename: "teclado_in.asm",
    contenido: `; Ejemplo guiado: leer una tecla con IN
;
; El teclado es un módulo de entrada. Cuando se aprieta una tecla, guarda
; su código ASCII en el puerto 53h. La CPU lo trae a AL con IN.
;
; Es lo mismo que hace INT 6 por dentro. Tocá «Instrucción» para ir
; de a una: en IN la CPU espera hasta que aprietes una tecla.
; Seguí el camino: teclado, puerto 53h, AL y memoria.

tecla DB 0              ; acá se guarda la tecla

IN AL, 53h              ; AL ← la tecla que está en el puerto
MOV tecla, AL           ; la guarda en la memoria
HLT`,
  },
  {
    nombre: "Leer una tecla",
    filename: "ingresar_caracter.asm",
    contenido: `; Ejemplo guiado: leer una tecla del teclado con INT 6
;
; INT 6 es un servicio del sistema que espera a que se apriete una tecla
; y guarda su código ASCII en la dirección de memoria que está en BL.
;
; Tocá «Final» para ejecutarlo: el programa queda esperando en INT 6.
; Apretá una tecla en el teclado que se abre y mirá la celda "car":
; por ejemplo, con la A mayúscula queda en 41h y con la a minúscula, en 61h.

car DB 0                ; acá se guarda la tecla

MOV BL, OFFSET car      ; BL ← dirección donde guardar la tecla
INT 6                   ; espera una tecla y la guarda en car
HLT`,
  },
  {
    nombre: "Prender las luces (LEDs)",
    filename: "control_leds.asm",
    contenido: `; Enciende las luces (una sí, una no): 1010 1010b\n; 31h = PB --> puerto de datos para las luces (LEDs)\n; 33h = CB --> puerto de control para las luces\n\n; Configura todos los bits de PB como salida para controlar las luces\nMOV AL, 0                ; 0000 0000b: todos los bits de PB en modo salida\nOUT 33h, AL              ; Escribe en CB para configurar PB como salida\n\n; Enciende las luces alternadas: 1010 1010b (170 decimal)\nMOV AL, 170              ; 1010 1010b: enciende los LEDs impares (7, 5, 3 y 1), apaga los pares\nOUT 31h, AL              ; Escribe el valor en PB para actualizar las luces\n\nHLT`,
  },
  {
    nombre: "Semáforo",
    filename: "semaforo.asm",
    contenido: `; Semáforo en el puerto 50h: cada bit prende una luz
;   bit 0 = rojo (1)   bit 1 = amarillo (2)   bit 2 = verde (4)
; No hace falta configurar nada: OUT 50h, AL cambia las luces al instante.
; Ejecutalo con «Instrucción» (de a una) y mirá el semáforo.

vueltas DB 2

inicio: MOV AL, 1        ; 0000 0001b: rojo
        OUT 50h, AL
        MOV AL, 3        ; 0000 0011b: rojo y amarillo, ¡preparados!
        OUT 50h, AL
        MOV AL, 4        ; 0000 0100b: verde
        OUT 50h, AL
        MOV AL, 2        ; 0000 0010b: amarillo
        OUT 50h, AL
        SUB vueltas, 1   ; ¿quedan vueltas?
        JNZ inicio
        MOV AL, 1        ; termina en rojo
        OUT 50h, AL
        HLT`,
  },
  {
    nombre: "Display de 7 segmentos",
    filename: "display_7_segmentos.asm",
    contenido: `; Display de 7 segmentos en el puerto 51h: cada bit prende un segmento
;
;      a          bit:  7  6  5  4  3  2  1  0
;    f   b        seg:  .  g  f  e  d  c  b  a
;      g
;    e   c        Ejemplo: el 1 usa b y c --> 0000 0110b = 06h
;      d
;
; Este programa cuenta de 0 a 9: busca en una tabla qué segmentos
; forman cada número y los manda al display con OUT.

digitos DB 3Fh, 06h, 5Bh, 4Fh, 66h, 6Dh, 7Dh, 07h, 7Fh, 6Fh  ; 0 al 9

         MOV BL, OFFSET digitos   ; BL apunta al primer dígito de la tabla
         MOV CL, 10               ; 10 dígitos para mostrar
mostrar: MOV AL, [BL]             ; segmentos del dígito actual
         OUT 51h, AL              ; ¡se ve en el display!
         ADD BL, 1                ; siguiente dígito
         SUB CL, 1
         JNZ mostrar
         HLT`,
  },
  {
    nombre: "Un píxel que se mueve",
    filename: "pixel_movil.asm",
    contenido: `; Ejemplo guiado: mover un píxel de derecha a izquierda
;
; La pantalla de píxeles tiene 8 filas de 8 píxeles. Cada fila es un
; puerto, de 70h (arriba) a 77h (abajo), y cada bit es un píxel:
; 1 = prendido, 0 = apagado. El puerto 78h elige el color.
;
; Un número multiplicado por 2 es el mismo número con los bits corridos
; un lugar a la izquierda: 0000 0001b, 0000 0010b, 0000 0100b...
;
; Ejecutalo con «Instrucción» (de a una) y mirá el píxel y AL.
; Probá cambiar: 1 por 3 en AL (dos píxeles juntos) o 73h por otra fila.

        MOV AL, 2        ; color: 1 rojo, 2 verde, 4 azul (se pueden sumar)
        OUT 78h, AL
        MOV AL, 1        ; 0000 0001b: el píxel de la derecha
mover:  OUT 73h, AL      ; dibuja la fila 3
        ADD AL, AL       ; AL x 2: el 1 pasa al bit de la izquierda
        JNC mover        ; C = 1 cuando el 1 se salió del byte
        HLT`,
  },
  {
    nombre: "Dibujar la letra A",
    filename: "pixel_letra_a.asm",
    contenido: `; Ejemplo guiado: dibujar la letra A en la pantalla de píxeles
;
; La forma más directa: una fila por vez, de arriba hacia abajo. Cada
; fila se pone en AL y se manda a su puerto (70h, 71h, 72h...).
; Mirá los unos de la columna de números: ya se ve la letra.
;
; Ejecutalo con «Instrucción» (de a una): cada OUT dibuja una fila.
; Probá cambiar los unos y ceros para dibujar la inicial de tu nombre.

        MOV AL, 6          ; 2 verde + 4 azul = celeste
        OUT 78h, AL        ; color de las filas que vienen

        MOV AL, 00011000b
        OUT 70h, AL        ; la punta de la letra
        MOV AL, 00111100b
        OUT 71h, AL
        MOV AL, 01100110b
        OUT 72h, AL
        MOV AL, 01100110b
        OUT 73h, AL
        MOV AL, 01111110b
        OUT 74h, AL        ; la barra del medio
        MOV AL, 01100110b
        OUT 75h, AL
        MOV AL, 01100110b
        OUT 76h, AL
        HLT`,
  },
  {
    nombre: "Dibujar una carita",
    filename: "pixel_carita.asm",
    contenido: `; Ejemplo guiado: dibujar una carita en la pantalla de píxeles
;
; El dibujo se guarda en memoria: 8 bytes, uno por fila. Mirá los unos
; de la tabla "cara": ya se ve la carita.
;
; El puerto cambia en cada vuelta, por eso va en DL: OUT DL, AL escribe
; en el puerto que dice DL.
;
; Ejecutalo con «Final» y mirá cómo aparece fila por fila.
; Probá cambiar los unos y ceros de la tabla para hacer tu dibujo.

cara    DB 00111100b
        DB 01000010b
        DB 10100101b     ; los ojos
        DB 10000001b
        DB 10100101b     ; la boca
        DB 10011001b
        DB 01000010b
        DB 00111100b

        MOV AL, 3        ; 1 rojo + 2 verde = amarillo
        OUT 78h, AL      ; color de las filas que vienen
        MOV BL, OFFSET cara ; BL apunta a la primera fila del dibujo
        MOV DL, 70h      ; DL tiene el puerto de la primera fila
fila:   MOV AL, [BL]     ; lee una fila del dibujo
        OUT DL, AL       ; ¡aparece en la pantalla!
        ADD BL, 1        ; siguiente fila en la memoria
        ADD DL, 1        ; siguiente puerto
        CMP DL, 78h      ; ¿ya se dibujaron las 8 filas?
        JNZ fila
        HLT`,
  },
  {
    nombre: "Un corazón que late",
    filename: "pixel_corazon.asm",
    contenido: `; Ejemplo guiado: una animación en la pantalla de píxeles
;
; Primero dibuja un corazón con un bucle. Después, para que lata, no
; hace falta dibujar todo de nuevo: alcanza con cambiar las dos filas de
; arriba. El corazón crece, se achica, y vuelve a empezar.
;
; Ejecutalo con «Final». Para verlo latir más rápido, subí la velocidad o
; desactivá las animaciones en Configuración.
; Probá cambiar la cantidad de latidos o el color.

latidos DB 5

corazon DB 01100110b     ; fila 2 (puerto 72h)
        DB 11111111b
        DB 01111110b
        DB 00111100b
        DB 00011000b     ; fila 6 (puerto 76h)

        MOV AL, 1        ; rojo
        OUT 78h, AL
        MOV BL, OFFSET corazon
        MOV DL, 72h      ; el dibujo empieza en la fila 2
fila:   MOV AL, [BL]     ; lee una fila del dibujo
        OUT DL, AL       ; la muestra
        ADD BL, 1        ; siguiente fila en la memoria
        ADD DL, 1        ; siguiente puerto
        CMP DL, 77h      ; ¿ya se dibujaron las 5 filas?
        JNZ fila

latir:  MOV AL, 01100110b
        OUT 71h, AL      ; crece: aparece una fila más arriba...
        MOV AL, 11111111b
        OUT 72h, AL      ; ...y la que estaba primera se completa
        MOV AL, 01100110b
        OUT 72h, AL      ; se achica: vuelve a como estaba
        MOV AL, 0
        OUT 71h, AL
        SUB latidos, 1   ; ¿quedan latidos?
        JNZ latir
        HLT`,
  },
  {
    nombre: "Contraseña con llaves",
    filename: "leer_contrasena.asm",
    contenido: `; Leer el valor de las llaves como contraseña hasta que el usuario la adivine
; Contraseña: 00001111b = 15 decimal (llaves 0-3 encendidas)
; Cuando se acierta, se encienden todos los LEDs como confirmación
clave DB 15               ; Contraseña esperada: 00001111b

; Configurar PB como salida (LEDs) y PA como entrada (llaves)
MOV AL, 0                 ; 00000000b: todos los bits de PB como salida
OUT 33h, AL               ; Escribe en CB para configurar PB
MOV AL, 255               ; 11111111b: todos los bits de PA como entrada
OUT 32h, AL               ; Escribe en CA para configurar PA

bucle:
    IN AL, 30h            ; Lee el valor actual de las llaves desde PA
    CMP AL, clave         ; Compara con la contraseña (15)
    JZ correcto           ; Si coincide, salta a correcto
    JMP bucle             ; Si no coincide, vuelve a intentar

correcto:
    MOV AL, 255           ; 11111111b: enciende todos los LEDs
    OUT 31h, AL           ; Escribe en PB para encender LEDs
    HLT`,
  },
  {
    nombre: "Impresora con sondeo",
    filename: "impresora_sondeo.asm",
    contenido: `; Imprime el string "Hola" en la impresora usando sondeo

dato DB "Hola", 0         ; String a imprimir, terminado en 0 (carácter nulo)

HS_DATA   EQU 40h         ; Dirección del registro de datos del Handshake
HS_STATUS EQU 41h         ; Dirección del registro de estado del Handshake

; --- Deshabilita las interrupciones del Handshake (bit 7 en 0) ---
IN  AL, HS_STATUS
AND AL, 01111111b         ; Fuerza el bit 7 a 0 (sin interrupciones)
OUT HS_STATUS, AL

; --- Inicializa el puntero al string ---
MOV BL, OFFSET dato       ; BL apunta al primer carácter del string

; --- Bucle principal: espera espacio en el buffer e imprime ---
Sondeo:
    IN  AL, HS_STATUS
    AND AL, 00000001b     ; Lee el flag busy (bit 0): 1=lleno, 0=libre
    JZ  ImprimirCadena   ; Si busy=0, hay espacio y puede imprimir
    JMP Sondeo            ; Si busy=1, espera hasta que haya espacio

ImprimirCadena:
    MOV AL, [BL]          ; Carga el siguiente carácter del string
    CMP AL, 0             ; ¿Es el final del string? (carácter nulo)
    JZ fin                ; Si sí, termina el programa

    OUT HS_DATA, AL       ; Envía el carácter al registro de datos del Handshake

    INC BL                ; Avanza al siguiente carácter del string
    JMP Sondeo            ; Repite el proceso para el próximo carácter

fin:
    HLT                   ; Detiene la ejecución`,
  },
  {
    nombre: "Impresora por interrupción",
    filename: "impresora_interrupcion.asm",
    contenido: `; ===============================================================================
; PROGRAMA: Impresión de string usando Handshake con interrupciones
; DESCRIPCIÓN: Imprime el string "hola" en la impresora utilizando el módulo
;              Handshake con interrupciones por hardware (IRQ2)
; ===============================================================================

; --- SECCIÓN DE DATOS ---
mensaje     db "Hola", 0    ; String a imprimir, terminado en carácter nulo
restantes   db 4           ; Contador de caracteres restantes por imprimir
puntero     db 0           ; Puntero al siguiente carácter (8 bits)

; --- CONSTANTES DE HANDSHAKE ---
HS_DATA     EQU 40h        ; Registro de datos del Handshake (puerto E/S)
HS_STATUS   EQU 41h        ; Registro de estado del Handshake (puerto E/S)

; --- CONSTANTES DE INTERRUPCIONES ---
ID          EQU 2          ; ID de la interrupción para Handshake (0-7)
IMR         EQU 21h        ; Registro de máscara de interrupciones del PIC
EOI         EQU 20h        ; Puerto para enviar End Of Interrupt al PIC
IRQ2        EQU 26h        ; Puerto para configurar la línea IRQ2
; ===============================================================================
; PROGRAMA PRINCIPAL
; ===============================================================================


; --- 1) CONFIGURACIÓN INICIAL ---
cli                        ; Deshabilitar interrupciones globales

; --- 2) CONFIGURACIÓN DEL HANDSHAKE ---
; Habilitar interrupciones del Handshake (bit 7 = 1)
in  al, HS_STATUS         ; Leer estado actual del Handshake
or  al, 10000000b         ; Activar bit 7 (habilitar interrupciones)
out HS_STATUS, al         ; Escribir configuración al Handshake

; --- 3) CONFIGURACIÓN DEL PIC (Controlador de Interrupciones) ---

; 3.1) Configurar máscara de interrupciones - Solo habilitar IRQ2
mov al, 11111011b         ; Máscara: habilita solo IRQ2 (bit 2=0), resto deshabilitado
out IMR, al               ; Aplicar máscara al PIC

; 3.2) Asignar ID de interrupción a la línea IRQ2
mov al, ID                ; Cargar ID de interrupción (2)
out IRQ2, al              ; Configurar línea IRQ2 con este ID

; 3.3) Configurar vector de interrupción en memoria
mov bl, ID                ; BL = posición en tabla de vectores (ID=2)
mov [bl], int2_handler    ; Almacenar dirección de rutina en vector[2]

; --- 4) INICIALIZACIÓN DE VARIABLES ---
mov al, offset mensaje    ; AL = dirección del primer carácter del string
mov puntero, al           ; Guardar en variable puntero

; --- 5) ENVIAR PRIMER CARÁCTER PARA INICIAR EL PROCESO ---
; Esperar que la impresora esté lista
esperar_listo:
    in al, HS_STATUS
    and al, 00000001b     ; Verificar bit busy
    jnz esperar_listo     ; Si busy=1, esperar

; Enviar primer carácter
mov bl, puntero           ; Cargar puntero
mov al, [bl]              ; Obtener primer carácter
cmp al, 0                 ; ¿Es string vacío?
jz fin                    ; Si está vacío, terminar

out HS_DATA, al           ; Enviar primer carácter
inc bl                    ; Avanzar puntero
mov puntero, bl           ; Guardar puntero actualizado
dec restantes             ; Decrementar contador

; --- 6) HABILITAR INTERRUPCIONES Y ESPERAR ---
sti                       ; Habilitar interrupciones globales

; --- 7) BUCLE DE ESPERA ---
; El programa principal espera hasta que se impriman todos los caracteres
bucle_espera:
    cmp restantes, 0      ; ¿Quedan caracteres por imprimir?
    jnz bucle_espera      ; Si quedan, seguir esperando

; --- 8) FINALIZACIÓN ---
fin:
hlt                       ; Detener ejecución del programa

; ===============================================================================
; RUTINA DE INTERRUPCIÓN IRQ2 - HANDSHAKE
; ===============================================================================
; DESCRIPCIÓN: Se ejecuta automáticamente cuando la impresora está lista
;              para recibir un nuevo carácter (busy = 0)
; ENTRADA: Variable puntero = dirección del siguiente carácter a imprimir
; SALIDA: Carácter enviado a la impresora, puntero actualizado
; ===============================================================================
org 80h
int2_handler:
    ; --- PRESERVAR CONTEXTO ---
    push al               ; Guardar registros que se van a modificar
    push bl

    ; --- VERIFICAR SI HAY MÁS CARACTERES ---
    cmp restantes, 0      ; ¿Quedan caracteres por imprimir?
    jz fin_interrupcion   ; Si no quedan, terminar

    ; --- OBTENER SIGUIENTE CARÁCTER ---
    mov bl, puntero       ; BL = puntero al siguiente carácter
    mov al, [bl]          ; AL = carácter apuntado por BL
    cmp al, 0             ; ¿Es el carácter nulo (fin de string)?
    jz fin_interrupcion   ; Si es 0, terminar

    ; --- ENVIAR CARÁCTER A LA IMPRESORA ---
    out HS_DATA, al       ; Escribir carácter al registro de datos del Handshake

    ; --- ACTUALIZAR PUNTEROS Y CONTADORES ---
    inc bl                ; Avanzar al siguiente carácter
    mov puntero, bl       ; Guardar puntero actualizado
    dec restantes         ; Decrementar contador de caracteres restantes

fin_interrupcion:
    ; --- ENVIAR EOI AL PIC ---
    mov al, 20h           ; Señal de fin de interrupción
    out EOI, al           ; Notificar al PIC

    ; --- RESTAURAR CONTEXTO ---
    pop bl                ; Restaurar registros preservados
    pop al

    ; --- RETORNO DE INTERRUPCIÓN ---
    iret                  ; Retorno de interrupción`,
  },
  {
    nombre: "Contador de pulsaciones",
    filename: "contador_press.asm",
    contenido: `; Programa: Contador de pulsaciones de cualquier tecla usando interrupciones
;
; Cómo probarlo: ejecutalo con «Final» y apretá teclas en el Teclado de la
; computadora. Cada tecla pide una interrupción por la línea IRQ1 del PIC y
; la rutina atenderPress suma 1 a la variable "cantidad" en la memoria.

;-----------------------------------------------
; 1) Definiciones y variables
;-----------------------------------------------

cantidad db 0          ; Variable: almacena la cantidad de veces que se presionó una tecla

ID   EQU 1             ; ID de la interrupción de teclado (puede ser 0-7)
IMR  EQU 21h           ; Dirección del registro IMR (máscara de interrupciones)
EOI  EQU 20h           ; Dirección para enviar End Of Interrupt al PIC
IRQ1 EQU 25h           ; Dirección para configurar la línea IRQ1 (teclado)

;-----------------------------------------------
; 2) Inicialización del PIC y vector de interrupción
;-----------------------------------------------

; 2.1) Habilitar solo la interrupción de teclado (IRQ1)
mov al, 11111101b      ; Habilita solo IRQ1 (bit 1 en 0), el resto deshabilitado
out IMR, al

; 2.2) Configurar el ID de la interrupción para IRQ1
mov al, ID             ; Cargar el ID elegido para teclado
out IRQ1, al

; 2.3) Asociar el vector de interrupción con la subrutina atenderPress
mov bl, ID             ; BL = ID de la interrupción
mov [bl], atenderPress ; Vector de interrupción: dirección de la rutina

;-----------------------------------------------
; 3) Bucle principal (espera activa)
;-----------------------------------------------

loop: jmp loop         ; Espera indefinida (el programa queda esperando interrupciones)

hlt                    ; (Opcional) Detiene la CPU si sale del bucle

;-----------------------------------------------
; 4) Rutina de atención de la interrupción de teclado
;-----------------------------------------------

org 50h                ; Dirección de la subrutina de atención

atenderPress:
    inc cantidad       ; Incrementa el contador cada vez que se presiona una tecla
    mov al, 20h        ; Código de End Of Interrupt (EOI)
    out EOI, al        ; Notifica al PIC que terminó la atención
    iret               ; Retorna de la interrupción`,
  },
  {
    nombre: "Timer con mensaje",
    filename: "timer_mensaje.asm",
    contenido: `; Programa: Muestra "hola" en la pantalla a los 10 segundos de iniciado y luego termina.
; Utiliza la interrupción del TIMER (línea IRQ0 del PIC, ID = 0).

mensaje db "hola"        ; Mensaje a mostrar
imprimio db 0            ; Flag para saber si ya imprimió

; Definición de direcciones de registros de dispositivos
CONT equ 10h             ; Registro de conteo del timer
COMP equ 11h             ; Registro de comparación del timer

EOI  equ 20h             ; End Of Interrupt (para PIC)
IMR  equ 21h             ; Interrupt Mask Register (PIC)
IRQ0 equ 24h             ; Registro con el ID de la línea IRQ0 (timer)
ID   equ 0               ; ID de la interrupción para el timer (0 a 5: 6 y 7 son del sistema)

; --- Habilitar interrupciones del timer ---
; IMR = 1111 1110b (solo habilita interrupciones del timer)
mov al, 11111110b        ; Habilita interrupciones del timer (bit 0 en 0)
out IMR, al

; --- Configurar vector de interrupción del timer ---
mov al, ID               ; ID de interrupción del timer
out IRQ0, al             ; La línea IRQ0 va a pedir la interrupción ID

; --- Instalar rutina de interrupción en el vector ---
mov bl, ID               ; BL = posición ID del vector de interrupciones
mov [bl], imp_msj        ; vector[ID] = dirección de la rutina imp_msj

; --- Configurar timer para 10 segundos ---
mov al, 10               ; Valor de comparación (10 segundos)
out COMP, al

mov al, 0                ; Reinicia el contador del timer
out CONT, al

; --- Esperar a que se imprima el mensaje ---
loopinf: cmp imprimio, 0 ; ¿Ya imprimió?
         jz loopinf      ; Si no, sigue esperando

hlt                      ; Termina el programa

; --- Rutina de interrupción del timer ---
org 50h
imp_msj:
         mov bl, offset mensaje ; Dirección del mensaje
         mov al, 4             ; Cantidad de caracteres de "hola"
         int 7                 ; Muestra el mensaje en la pantalla
         mov imprimio, 1       ; Marca que ya imprimió
         mov al, 20h           ; Señal de fin de interrupción
         out EOI, al           ; Notifica al PIC
         iret                  ; Retorna de la interrupción`,
  },
  {
    nombre: "Copiar con DMA",
    filename: "dma_copiar.asm",
    contenido: `; Programa: copiar un mensaje con el DMA (acceso directo a memoria)
;
; La CPU no copia los bytes: solo programa el DMA (origen, destino y
; cantidad) y lo arranca. Desde ahí, al final de cada instrucción el DMA
; le pide el bus a la CPU (HOLD), la CPU se lo cede (HLDA) y el DMA copia
; un byte de "mensaje" a la dirección 3Ah. Mientras tanto la CPU sigue con su bucle.
; Cuando termina, el DMA avisa con una interrupción por la línea IRQ3 del PIC.
;
; Probá cambiar el modo a ráfaga (mov al, 11b): el DMA copia los 4 bytes
; de una sola vez, sin devolverle el bus a la CPU entre byte y byte.

mensaje db "HOLA"        ; Origen: lo que se va a copiar (queda en 2Ah)
listo   db 0             ; La rutina de interrupción lo pone en 1

COPIA EQU 3Ah            ; Destino: la fila de abajo, justo debajo de "HOLA"

ORIG EQU 60h             ; DMA: dirección de origen
DEST EQU 61h             ; DMA: dirección de destino
CONT EQU 62h             ; DMA: cantidad de bytes a copiar
CTRL EQU 63h             ; DMA: control (bit 0 = arrancar, bit 1 = ráfaga)

EOI  EQU 20h             ; PIC: fin de interrupción
IMR  EQU 21h             ; PIC: máscara de interrupciones
IRQ3 EQU 27h             ; PIC: ID de la línea del DMA
ID   EQU 3               ; ID de la interrupción del DMA

; --- 1) PIC: habilitar solo IRQ3 (DMA) e instalar la rutina ---
mov al, 11110111b        ; Bit 3 en 0: IRQ3 habilitada
out IMR, al
mov al, ID
out IRQ3, al
mov bl, ID
mov [bl], fin_dma        ; Vector de interrupciones: ID -> fin_dma

; --- 2) Programar el DMA ---
mov al, offset mensaje
out ORIG, al             ; Copiar desde "mensaje"...
mov al, COPIA
out DEST, al             ; ...hacia 3Ah...
mov al, 4
out CONT, al             ; ...4 bytes
mov al, 1                ; Arrancar en modo robo de ciclo
out CTRL, al

; --- 3) La CPU sigue con lo suyo mientras el DMA copia ---
espera: cmp listo, 0
        jz espera
hlt

; --- 4) Rutina de interrupción: el DMA terminó ---
org 50h
fin_dma:
        mov listo, 1
        mov al, 20h
        out EOI, al      ; Avisar al PIC que terminó la atención
        iret`,
  },
];
