import { describe, expect, it } from "vitest";

import { assemble } from "../src";

function bytesOf(line: string) {
  const result = assemble(`${line}\nHLT`);
  if (!result.success) throw new Error(`No se pudo ensamblar ${line}`);
  return Array.from(result.instructions[0].toBytes());
}

const REGISTERS = ["AL", "BL", "CL", "DL"];
const JUMPS = ["JMP", "JZ", "JNZ", "JC", "JNC", "JS", "JNS", "JO", "JNO", "CALL"];

// Categorías por código de operación: 12 saltos e INT, 13 sin operandos, 14 E/S y pila
describe("formato de las instrucciones", () => {
  it.each([
    ["INT 6", [0b1100_1011, 6]],
    ["HLT", [0b1101_0000]],
    ["RET", [0b1101_0001]],
    ["IRET", [0b1101_0010]],
    ["CLI", [0b1101_0011]],
    ["STI", [0b1101_0100]],
    ["OUT DL, AL", [0b1110_0000]],
    ["OUT 30h, AL", [0b1110_0001, 0x30]],
    ["IN AL, DL", [0b1110_0010]],
    ["IN AL, 30h", [0b1110_0011, 0x30]],
    ["PUSH AL", [0b1110_0100]],
    ["PUSH DL", [0b1110_0111]],
    ["POP AL", [0b1110_1000]],
    ["POP DL", [0b1110_1011]],
    ["JNZ 20h", [0b1100_0010, 0x20]],
  ])("%s", (line, bytes) => {
    expect(bytesOf(line)).toEqual(bytes);
  });

  // Categoría 15, compartida con las lógicas
  it.each(["INC", "DEC", "NEG", "NOT"])("%s", name => {
    REGISTERS.forEach((reg, i) =>
      expect(bytesOf(`${name} ${reg}`)).toEqual([0b1111_0011 | (i << 2)]),
    );
    expect(bytesOf(`${name} BYTE PTR [20h]`)).toEqual([0b1111_0011, 0x20]);
    expect(bytesOf(`${name} BYTE PTR [BL]`)).toEqual([0b1111_0111]);
  });

  // Las lógicas y las de un operando (INC, DEC, NEG, NOT) comparten códigos y no entran acá
  it("ninguna instrucción principal comparte el primer byte con otra", () => {
    const lines = [
      ...["MOV", "ADD", "SUB", "CMP"].flatMap(name => [
        ...REGISTERS.flatMap(rx => [
          ...REGISTERS.map(ry => `${name} ${rx}, ${ry}`),
          `${name} ${rx}, [20h]`,
          `${name} ${rx}, [BL]`,
          `${name} ${rx}, 5`,
          `${name} [20h], ${rx}`,
          `${name} [BL], ${rx}`,
        ]),
        `${name} BYTE PTR [20h], 5`,
        `${name} BYTE PTR [BL], 5`,
      ]),
      ...JUMPS.map(name => `${name} 20h`),
      ...["PUSH", "POP", "MUL", "DIV"].flatMap(name => REGISTERS.map(r => `${name} ${r}`)),
      ...["OUT DL, AL", "OUT 30h, AL", "IN AL, DL", "IN AL, 30h"],
      ...["INT 6", "HLT", "RET", "IRET", "CLI", "STI"],
    ];

    const byCode = new Map<number, string[]>();
    for (const line of lines) {
      const [code] = bytesOf(line);
      byCode.set(code, [...(byCode.get(code) ?? []), line]);
    }
    expect([...byCode.values()].filter(same => same.length > 1)).toEqual([]);
  });
});
