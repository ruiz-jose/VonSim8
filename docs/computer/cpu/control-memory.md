# Memoria de control y secuenciador

La unidad de control sabe cómo ejecutar cada instrucción porque tiene guardado su **microprograma**: la lista de pasos elementales, o microinstrucciones, que hay que hacer. VonSim8 muestra cómo se usa.

Para verlo, tocá **memoria de control** en la unidad de control, dentro del diagrama de la CPU. Al empezar está oculto.

## Memoria de control

Muestra las microinstrucciones de la instrucción actual, separadas en las dos fases del [ciclo de instrucción](../../instructioncycle/): primero las de búsqueda, que son iguales para todas las instrucciones, y después las de ejecución. La que se está leyendo queda resaltada.

Los pasos son los mismos que se ven en el panel **Ciclo de instrucción**.

## Secuenciador

En cada paso, la microinstrucción leída viaja al secuenciador, que la convierte en **señales de control** y las envía a los componentes de la CPU. Al pasar el mouse por una señal se ve qué hace. Los colores indican el tipo:

| Color   | Tipo de señal                           |
| :------ | :-------------------------------------- |
| Naranja | Un registro pone su valor en el bus     |
| Celeste | Un registro carga el valor del bus      |
| Rojo    | Lectura o escritura en la memoria       |
| Verde   | Operación de la ALU                     |
| Violeta | Incremento o decremento de un registro  |

Por ejemplo, para el primer paso de la búsqueda, `MAR ← IP`, el secuenciador indica que `IP` salga al bus y que `MAR` cargue ese valor.
