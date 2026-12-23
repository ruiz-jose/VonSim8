; Lee una tecla del puerto del teclado (53h) con IN, sin usar INT 6.

tecla DB 0

IN AL, 53h              ; espera una tecla y la trae a AL
MOV tecla, AL           ; la guarda en la memoria
HLT
