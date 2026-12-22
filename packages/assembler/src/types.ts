import type { TupleToUnion } from "type-fest";

// #=========================================================================#
// # Syntax                                                                  #
// #=========================================================================#

/**
 * Estilo del lenguaje ensamblador:
 * - `masm`: `MOV AL, x` lee el dato y `OFFSET x` da la dirección.
 * - `nasm`: `MOV AL, [x]` lee el dato y `x` da la dirección.
 */
export const SYNTAXES = ["masm", "nasm"] as const;
export type Syntax = TupleToUnion<typeof SYNTAXES>;

// #=========================================================================#
// # Registers                                                               #
// #=========================================================================#

export const BYTE_REGISTERS = ["AL", "BL", "CL", "DL", "AH", "BH", "CH", "DH"] as const;
export type ByteRegister = TupleToUnion<typeof BYTE_REGISTERS>;

export const WORD_REGISTERS = ["AX", "BX", "CX", "DX", "SP"] as const;
export type WordRegister = TupleToUnion<typeof WORD_REGISTERS>;

export const REGISTERS = [...BYTE_REGISTERS, ...WORD_REGISTERS] as const;
export type Register = TupleToUnion<typeof REGISTERS>;

// #=========================================================================#
// # Data directives                                                         #
// #=========================================================================#

export const DATA_DIRECTIVES = ["DB", "DW", "EQU"] as const;
export type DataDirective = TupleToUnion<typeof DATA_DIRECTIVES>;

// #=========================================================================#
// # Instructions                                                            #
// #=========================================================================#

export const INSTRUCTIONS = [
  // Data transfer
  "MOV",
  "PUSH",
  "POP",
  "IN",
  "OUT",
  "PUSHF",
  "POPF",
  // Arithmetic
  "ADD",
  "ADC",
  "INC",
  "SUB",
  "SBB",
  "DEC",
  "NEG",
  "CMP",
  "MUL",
  "DIV",
  // Logic
  "NOT",
  "AND",
  "OR",
  "XOR",
  // Control transfer
  "CALL",
  "JMP",
  "RET",
  "JZ",
  "JO",
  "JS",
  "JC",
  "JNZ",
  "JNO",
  "JNS",
  "JNC",
  "INT",
  "IRET",
  // Processor control
  "CLI",
  "STI",
  "NOP",
  "HLT",
] as const;
export type Instruction = TupleToUnion<typeof INSTRUCTIONS>;

// #=========================================================================#
// # Keywords                                                                #
// #=========================================================================#

export const KEYWORDS = [
  "OFFSET",
  "ORG",
  "BYTE",
  "WORD",
  "PTR",
  "END",
  ".DATA",
  ".CODE",
  ...REGISTERS,
  ...INSTRUCTIONS,
  ...DATA_DIRECTIVES,
] as const;
export type Keyword = TupleToUnion<typeof KEYWORDS>;
