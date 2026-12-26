# Ciclo de la instrucción Completo

## Etapa 1: Búsqueda

Esta etapa es igual para todas las instrucciones. Su objetivo es leer la instrucción desde la memoria y cargarla en el **Registro de Instrucciones** (`IR`). Consta de tres microoperaciones:

1. **`MAR` ← `IP`**  
   La UC transfiere al **Registro de Direcciones de Memoria** (`MAR`) la dirección de la próxima instrucción, almacenada en el **Puntero de Instrucción** (`IP`).
2. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1**  
   La UC activa la señal de lectura para leer la instrucción ubicada en la dirección contenida en el `MAR`. El valor leído se guarda en el **Registro de Datos de Memoria** (`MBR`) y, al mismo tiempo, el `IP` se incrementa para apuntar a la siguiente instrucción u operando.
3. **`IR` ← `MBR`**  
   El contenido del `MBR` se transfiere al `IR`, dejando la instrucción lista para ser decodificada y ejecutada.


## Etapa 2: Ejecución

En esta etapa, el **decodificador de instrucciones** interpreta el valor en el registro `IR`. A partir del código de operación, lee las microinstrucciones necesarias en la **memoria de control** para determinar el tipo de instrucción, la cantidad de operandos y el modo de direccionamiento.

Luego, estas microinstrucciones se envían al **secuenciador**, que genera las señales de control precisas para ejecutar la operación.

A continuación se detallan los ciclos para las instrucciones más comunes:

### Instrucciones con dos operandos: **MOV**, **ADD**, **SUB**, **CMP**

#### Destino en registro (`Rx`)

- **Modo entre registros (`Rx`, `Ry`)**

  4. La ejecución se realiza en un solo paso:
     - **MOV**: `Rx` ← `Ry`
     - **ADD**: `Rx` ← `Rx` + `Ry` | update(Flags)
     - **SUB**: `Rx` ← `Rx` - `Ry` | update(Flags)
     - **CMP**: `Rx` - `Ry` | update(Flags) *(solo actualiza flags)*

- **Modo directo (`Rx`, `[Dirección]`)**

  4. **`MAR` ← `IP`** — Obtener dirección del operando fuente.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer la dirección desde memoria e incrementar `IP`.
  6. **`MAR` ← `MBR`** — Transferir la dirección al `MAR`.
  7. **`MBR` ← read(Memoria[`MAR`])** — Obtener el dato.
  8. Ejecutar la operación:
     - **MOV**: `Rx` ← `MBR`
     - **ADD**: `Rx` ← `Rx` + `MBR` | update(Flags)
     - **SUB**: `Rx` ← `Rx` - `MBR` | update(Flags)
     - **CMP**: `Rx` - `MBR` | update(Flags) *(solo actualiza flags)*

- **Modo inmediato (`Rx`, `Dato`)**

  4. **`MAR` ← `IP`** — Obtener dirección del dato inmediato.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer el dato e incrementar `IP`.
  6. Ejecutar la operación (igual que en el caso anterior).

- **Modo indirecto (`Rx`, `[BL]`)**

  4. **`MAR` ← `BL`** — Obtener dirección del dato desde el registro `BL`.
  5. **`MBR` ← read(Memoria[MAR])** — Leer el dato.
  6. Ejecutar la operación (igual que en el caso anterior).

#### Destino en memoria (`[Dirección]` o `[BL]`)

En este caso, el resultado de la operación se almacena en una dirección de memoria especificada en la instrucción o indicada por el contenido del registro `BL`.

- **Modo directo (`[Dirección]`, `Ry`)**

  4. **`MAR` ← `IP`** — Obtener dirección destino.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer la dirección e incrementar `IP`.
  6. **`MAR` ← `MBR`** — Transferir dirección a `MAR`.

  Según la instrucción:

  **MOV**:

  7. **`MBR` ← `Ry`** — Copiar `Ry` al `MBR`.

  8. **write(Memoria[`MAR`]) ← `MBR`**  — Escribir en memoria.

  **ADD/SUB/CMP**:

  7. **`MBR` ← read(Memoria[`MAR`])** — Leer el dato.

  8. Ejecutar la operación:
     - **ADD**: `MBR` ← `MBR` + `Ry` | update(Flags)
     - **SUB**: `MBR` ← `MBR` - `Ry` | update(Flags)
     - **CMP**: `MBR` - `Ry` | update(Flags) **(solo actualiza flags)**

  9. Si es **ADD** o **SUB**: **write(Memoria[`MAR`]) ← `MBR`**  — Escribir en memoria.

- **Modo indirecto (`[BL]`, `Ry`)**

  4. **`MAR` ← `BL`** — Transferir dirección de destino (en `BL`) a `MAR`.

  Según la instrucción:


  **MOV**:

  5. **`MBR` ← `Ry`** — Copiar `Ry` al `MBR`.

  6. **write(Memoria[MAR]) ← `MBR`** — Escribir en memoria.

   **ADD/SUB/CMP**:

  5. **`MBR` ← read(Memoria[`MAR`])** — Leer el dato.

  6. **ADD/SUB/CMP**: Ejecutar la operación (igual que en el caso anterior).

  7. Si es **ADD** o **SUB**: **write(Memoria[`MAR`]) ← `MBR`** — Escribir en memoria.

- **Modo directo-inmediato (`[Dirección]`, `Dato`)**

  4. **`MAR` ← `IP`** — Obtener dirección destino.
  5. **`MBR` ← read(Memoria[MAR])** | **`IP` ← `IP` + 1** — Leer dirección e incrementar `IP`.
  6. **`MAR` ← `IP`** | **`ri` ← `MBR`** — Preparar para leer el dato y guardar la dirección destino en un registro intermedio (`ri`).
  7. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer dato e incrementar `IP`.

  Según la instrucción:


  **MOV**: 
  
  8. **`MAR` ← `ri`** — Copiar dirección destino.

  9. **write(Memoria[`MAR`]) ← `MBR`** — Escribir en memoria.

  **ADD/SUB/CMP**:

  8. **`MAR` ← `ri`** | **`id` ← `MBR`** — Cargar dirección destino y guardar el valor inmediato en `id`.

  9. **`MBR` ← read(Memoria[MAR])** — Leer el valor actual de destino.

  10. Ejecutar la operación:
     - **ADD**: `MBR` ← `MBR` + `id`  | update(Flags)
     - **SUB**: `MBR` ← `MBR` - `id` | update(Flags)
     - **CMP**: `MBR` - `id` | update(Flags) *(solo actualiza flags)*
  11. Si es **ADD** o **SUB**: **write(Memoria[`MAR`]) ← `MBR`** — Escribir en memoria.

- **Modo indirecto-inmediato (`[BL]`, `Dato`)**

  4. **`MAR` ← `IP`** — Obtener dirección del dato inmediato.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer dato e incrementar `IP`.

  Según la instrucción:


  **MOV**:

  6. **`MAR` ← `BL`** — Copiar dirección de destino.

  7. **write(Memoria[MAR]) ← `MBR`**

  **ADD/SUB/CMP**:

  6. **`MAR` ← `BL`** | **`id` ← `MBR`** — Cargar la dirección destino y guardar el valor inmediato en id.

  7. **`MBR` ← read(Memoria[MAR])** — Leer el valor actual de destino.

  8. Ejecutar la operación (igual que en el caso anterior).

  9. Si es **ADD** o **SUB**: **write(Memoria[`MAR`]) ← `MBR`** — Escribir en memoria.

---

### Instrucciones con un operando: **INC**, **DEC**, **NEG**, **NOT**

- **Registro (`Rx`)**

  4. La ejecución se realiza en un solo paso:
     - **INC**: `Rx` ← `Rx` + 1 | update(Flags)
     - **DEC**: `Rx` ← `Rx` - 1 | update(Flags)
     - **NEG**: `Rx` ← NEG `Rx` | update(Flags)
     - **NOT**: `Rx` ← NOT `Rx` | update(Flags)

- **Memoria (`[Dirección]`)**

  4. **`MAR` ← `IP`** — Obtener la dirección del operando.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer la dirección e incrementar `IP`.
  6. **`MAR` ← `MBR`** — Transferir la dirección al `MAR`.
  7. **`MBR` ← read(Memoria[`MAR`])** — Obtener el dato.
  8. Ejecutar la operación sobre `MBR`. Por ejemplo, **INC**: `MBR` ← `MBR` + 1 | update(Flags).
  9. **write(Memoria[`MAR`]) ← `MBR`** — Escribir en memoria.

Las instrucciones [`MUL`](../computer/instructions/mul#ciclo-de-instruccion) y [`DIV`](../computer/instructions/div#ciclo-de-instruccion) tienen su ciclo en su propia página.

---

### Saltos: **JMP**, **Jxx**

- **Salto a (`Dirección`)**

  4. **`MAR` ← `IP`** — Obtener la dirección del salto.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer la dirección de destino e incrementar `IP`.

  Según la instrucción:

  **JMP**:

  6. **`IP` ← `MBR`**

  **Jxx**:

  6. **`IP` ← `MBR`** si se cumple la condición del flag `xx`; en caso contrario, este paso no se hace y continúa con la siguiente instrucción.

---

### Entrada/salida: **IN**, **OUT**

El número de puerto va en `MAR`, igual que una dirección de memoria. La señal `IO/M` indica que la lectura o la escritura es en la [memoria E/S](../io/modules/).

- **Puerto fijo (`IN AL, Puerto` y `OUT Puerto, AL`)**

  4. **`MAR` ← `IP`** — Obtener la dirección del número de puerto.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer el número de puerto e incrementar `IP`.
  6. **`MAR` ← `MBR`** — Transferir el número de puerto al `MAR`.

  Según la instrucción:

  **IN**:

  7. **`MBR` ← read(E/S[`MAR`])** — Leer el puerto.
  8. **`AL` ← `MBR`** — Copiar el dato en `AL`.

  **OUT**:

  7. **`MBR` ← `AL`** — Copiar `AL` al `MBR`.
  8. **write(E/S[`MAR`]) ← `MBR`** — Escribir en el puerto.

- **Puerto variable (`IN AL, DL` y `OUT DL, AL`)**

  4. **`MAR` ← `DL`** — El número de puerto está en `DL`: no hace falta leerlo de la memoria.

  **IN**:

  5. **`MBR` ← read(E/S[`MAR`])** — Leer el puerto.
  6. **`AL` ← `MBR`** — Copiar el dato en `AL`.

  **OUT**:

  5. **`MBR` ← `AL`** — Copiar `AL` al `MBR`.
  6. **write(E/S[`MAR`]) ← `MBR`** — Escribir en el puerto.

---

### Pila: **PUSH**, **POP**

- **PUSH `Ry`**

  4. **`MBR` ← `Ry`** | **`SP` ← `SP` - 1** — Copiar el dato al `MBR` y reservar un lugar en la pila.
  5. **`MAR` ← `SP`** — Transferir la dirección del tope.
  6. **write(Memoria[`MAR`]) ← `MBR`** — Escribir en la pila.

- **POP `Rx`**

  4. **`MAR` ← `SP`** — Transferir la dirección del tope.
  5. **`MBR` ← read(Memoria[`MAR`])** — Leer el dato.
  6. **`Rx` ← `MBR`** | **`SP` ← `SP` + 1** — Copiarlo en el registro y liberar el lugar.

---

### Subrutinas: **CALL**, **RET**

- **CALL `Dirección`**

  4. **`MAR` ← `IP`** — Obtener la dirección de la subrutina.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leerla e incrementar `IP`, que queda con la dirección de retorno.
  6. **`ri` ← `MBR`** | **`SP` ← `SP` - 1** — Guardar la dirección de la subrutina en `ri` y reservar un lugar en la pila.
  7. **`MAR` ← `SP`** | **`MBR` ← `IP`** — Preparar la dirección de retorno.
  8. **write(Memoria[`MAR`]) ← `MBR`** | **`IP` ← `ri`** — Guardarla en la pila y saltar a la subrutina.

- **RET**

  4. **`MAR` ← `SP`** — Transferir la dirección del tope.
  5. **`MBR` ← read(Memoria[`MAR`])** — Leer la dirección de retorno.
  6. **`IP` ← `MBR`** | **`SP` ← `SP` + 1** — Volver y liberar el lugar.

---

### Interrupciones: **INT** e **IRET**

- **INT `N`**

  4. **`MAR` ← `IP`** — Obtener la dirección del número de interrupción.
  5. **`MBR` ← read(Memoria[`MAR`])** | **`IP` ← `IP` + 1** — Leer el número e incrementar `IP`.
  6. **`ri` ← `MBR`** | **`SP` ← `SP` - 1** — Guardar el número en `ri` y reservar un lugar en la pila.
  7. **`MBR` ← `FLAGS`** | **`MAR` ← `SP`** — Preparar los flags.
  8. **write(Memoria[`MAR`]) ← `MBR`** | **update(Flags I=0)** — Guardarlos en la pila e inhabilitar las interrupciones.
  9. **`MBR` ← `IP`** | **`SP` ← `SP` - 1** — Preparar la dirección de retorno.
  10. **`MAR` ← `SP`** — Transferir la dirección del tope.
  11. **write(Memoria[`MAR`]) ← `MBR`** — Guardar la dirección de retorno en la pila.
  12. **`MAR` ← `ri`** — El número de interrupción es la dirección de su entrada en el [vector de interrupciones](../computer/cpu#interrupciones).
  13. **`MBR` ← read(Memoria[`MAR`])** — Leer la dirección de la rutina.
  14. **`IP` ← `MBR`** — Saltar a la rutina.

- **IRET**

  4. **`MAR` ← `SP`** — Transferir la dirección del tope.
  5. **`MBR` ← read(Memoria[`MAR`])** — Leer la dirección de retorno.
  6. **`IP` ← `MBR`** | **`SP` ← `SP` + 1** — Recuperar `IP` y liberar el lugar.
  7. **`MAR` ← `SP`** — Transferir la dirección del nuevo tope.
  8. **`MBR` ← read(Memoria[`MAR`])** — Leer los flags guardados.
  9. **`Flags` ← `MBR`** | **`SP` ← `SP` + 1** — Recuperar los flags y liberar el lugar.

---

### Instrucciones de control

- **CLI**

  4. **update(Flags I=0)** — Inhabilitar las interrupciones.

- **STI**

  4. **update(Flags I=1)** — Habilitar las interrupciones.

- **HLT**

  4. Detiene la ejecución de la CPU.

## Chequeo de interrupciones

Al final de la ejecución de cada instrucción, la CPU se fija si hay una interrupción por hardware pendiente. La atiende si el [PIC](../io/modules/pic) la pide (`INTR = 1`) y las interrupciones están habilitadas (`I = 1`). Si no, sigue con la búsqueda de la próxima instrucción.

El panel **Ciclo de instrucción** muestra esa pregunta con su respuesta en los programas que usan interrupciones.
