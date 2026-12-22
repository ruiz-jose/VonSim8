# Teclado

El teclado es un dispositivo de entrada que permite al usuario ingresar caracteres al sistema. La forma de comunicarse con el teclado es mediante una [llamada al sistema](../../computer/cpu#llamadas-al-sistema). Esto es así por simplicidad, ya que un teclado real es mucho más complejo.

Con la llamada `INT 6` se detiene la ejecución del código hasta que se presione una tecla en el teclado. El carácter que correspona será guardado en la dirección de memoria almacenada en `BL` según su representación en ASCII.

```vonsim
car db 0
mov bl, offset car
int 6
; El usuario escribe un carácter
hlt

; El carácter escrito se almacenó en 'car'.
; Por ejemplo, si el usuario presionó la tecla 'a', entonces
; se almacena el valor 61h en 'car'.
```

Cuando el programa llega a `INT 6`, el teclado se abre sobre la computadora y espera. Se puede hacer clic en una tecla o usar el teclado de la computadora. Al elegirla, se muestra su código ASCII y dónde se guarda, y el teclado se cierra. Con «Ocultar» se lo achica para mirar la computadora mientras el programa espera.

Si el programa usa el [PIC](../modules/pic), el teclado se ve completo todo el tiempo, porque cada tecla que se aprieta pide una interrupción por la línea `IRQ1`.
