# Timer

El _timer_ es un módulo que cuenta con dos registros internos:

- el registro `CONT` (dirección `10h` de la [memoria E/S](./index)),
- y el registro `COMP` (dirección `11h` de la [memoria E/S](./index)).

Cuando el [reloj](../devices/clock) hace tic, se incrementa el registro `CONT` en uno. Empieza a contar luego de la primera escritura en el registro `CONT`. Cuando el registro `CONT` coincide con el registro `COMP`, se dispara una interrupción por la línea `IRQ0` del [PIC](./pic).

En el diagrama, debajo de cada registro está su valor en decimal. Más abajo, una barra y un texto muestran qué está haciendo el _timer_:

- **Falta cargar COMP con OUT**: el programa todavía no eligió cuándo tiene que avisar.
- **Faltan 7 tics para avisar**: `CONT` va camino a `COMP`.
- **¡Llegó! Avisa por IRQ0**: `CONT` llegó a `COMP` y se dispara la interrupción.
- **Pasó COMP: sigue hasta FFh**: `CONT` ya pasó a `COMP`. Va a contar hasta `FFh`, volver a `00h` y recién ahí llegar de nuevo. Para que avise antes, la rutina de interrupción tiene que poner `CONT` en 0.

Está basado en el PIT 8253 de Intel, pero con algunas modificaciones para simplificar su funcionamiento.
