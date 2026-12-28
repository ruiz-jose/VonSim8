/** Formato de las instrucciones entre registros: operación, destino y origen. */
export const OPERATIONS = { MOV: 0b0000, ADD: 0b0011, SUB: 0b0110 } as const;
export const REGISTERS = { AL: 0b00, BL: 0b01, CL: 0b10, DL: 0b11 } as const;

export type Operation = keyof typeof OPERATIONS;
export type Register = keyof typeof REGISTERS;

export const bits = (value: number, length: number) => value.toString(2).padStart(length, "0");

export const encode = (operation: Operation, to: Register, from: Register) =>
  (OPERATIONS[operation] << 4) | (REGISTERS[to] << 2) | REGISTERS[from];
