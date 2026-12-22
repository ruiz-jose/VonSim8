import { assemble, convertSyntax, type Syntax } from "@vonsim/assembler";

import { getSettings } from "@/lib/settings";

/** Sintaxis elegida en la Configuración (MASM o NASM). */
export const getSyntax = (): Syntax => getSettings().syntax;

/** Ensambla el programa del alumno con la sintaxis elegida en la Configuración. */
export const assembleProgram = (source: string) => assemble(source, getSyntax());

/**
 * Los programas que trae el simulador (ejemplos, misiones, guía) están escritos
 * en MASM: esto los pasa a la sintaxis elegida.
 */
export const inSyntax = (program: string, syntax: Syntax = getSyntax()) =>
  syntax === "masm" ? program : convertSyntax(program, syntax);
