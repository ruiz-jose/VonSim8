; Lee una tecla con INT 6 y la guarda en la variable "tecla".

tecla DB 0

MOV BL, OFFSET tecla    ; BL = dirección donde guardar la tecla
INT 6                   ; espera una tecla y la guarda
HLT
