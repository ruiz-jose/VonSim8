// Ejemplo de formato binario: qué bytes ocupa cada instrucción en la memoria.

export const ejemplosBinario = [
  {
    nombre: "Codificar un programa a mano",
    filename: "codificar.asm",
    contenido: `; Ejemplo guiado: los bytes de cada instrucción
;
; Antes de ejecutar, escribí en papel los bytes de cada instrucción.
; Después buscalos en la memoria: están en orden, uno por celda.
;
; Registros: AL = 00, BL = 01, CL = 10, DL = 11
; Entre registros alcanza con un byte: operación, destino y origen.
; Si hace falta un dato o una dirección, va en el byte que sigue.
;
; Tocá «Instrucción» y mirá cuánto avanza IP: es la cantidad de bytes.

n   DB 7
res DB 0

MOV BL, 4       ; 0001 01 10 y el dato: 2 bytes (16h 04h)
MOV AL, n       ; 0001 00 00 y la dirección de n: 2 bytes
ADD AL, BL      ; 0011 00 01: 1 byte (31h)
MOV res, AL     ; 0010 00 00 y la dirección de res: 2 bytes
HLT             ; 1101 0000: 1 byte (D0h)`,
  },
];
