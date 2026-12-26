# INT

Esta instrucción emite una [interrupción](../cpu#interrupciones) por software. El [_flag_](../cpu#flags) `I` cambia a `0` obligatoriamente porque se va a ejecutar una interrupción. Los demás _flags_ no se modifican.

## Uso

```vonsim
INT N
```

_N_ es el número de interrupción, que debe ser un [valor inmediato](../assembly#valores-inmediatos) entre `0` y `7`: el [vector de interrupciones](../cpu#interrupciones) tiene 8 entradas.

Utiliza el mismo mecanismo de vector de interrupciones que las interrupciones por hardware. Generalmente se utiliza para realizar [llamadas al sistema](../cpu#llamadas-al-sistema), pero si se la llama con cualquier otro número, se ejecutará la rutina de interrupción asociada a ese número. Los pasos están en el [ciclo de instrucción](../../instructioncycle/instructioncycle#interrupciones-int-e-iret).

## Codificación

`1100_1011`, _número de interrupción_
