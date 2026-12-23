; Escribir un mensaje en la pantalla con OUT, sin INT 7.
; La pantalla está en el puerto 52h y recibe un carácter por vez.

mensaje DB "Hola VonSim8!", 0   ; el 0 marca el final

        MOV BL, OFFSET mensaje  ; BL apunta al primer carácter
enviar: MOV AL, [BL]            ; lee un carácter de la memoria
        CMP AL, 0
        JZ fin                  ; llegó al final
        OUT 52h, AL             ; lo envía a la pantalla
        ADD BL, 1               ; pasa al siguiente
        JMP enviar
fin:    HLT
