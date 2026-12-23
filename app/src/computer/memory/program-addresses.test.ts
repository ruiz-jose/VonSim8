import { assemble, type AssembleResultSuccess } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { programAddressesFrom, systemRoutineAddresses } from "./program-addresses";

function instructionsOf(code: string) {
  return (assemble(code) as AssembleResultSuccess).instructions;
}

describe("programAddressesFrom", () => {
  it("rotula la instrucción, su operando y la etiqueta como están escritos", () => {
    const code = "x DB 3\nbucle: MOV AL, x\nHLT";
    const entries = programAddressesFrom(instructionsOf(code), code);
    expect(entries[0]).toMatchObject({ name: "MOV AL, x", mnemonic: "MOV", codeLabel: "bucle" });
    expect(entries[1]).toMatchObject({ address: entries[0].address + 1, name: "x" });
  });
});

describe("systemRoutineAddresses", () => {
  it("no agrega nada si el programa no usa INT", () => {
    expect(systemRoutineAddresses(instructionsOf("HLT"))).toEqual([]);
  });

  it("rotula la rutina de pantalla desde D0h cuando se usa INT 7", () => {
    const entries = systemRoutineAddresses(instructionsOf("MOV AL, 1\nINT 7\nHLT"));
    const at = (address: number) => entries.find(entry => entry.address === address);
    expect(at(0xd0)).toMatchObject({ mnemonic: "PUSH", name: "push CL" });
    expect(at(0xd2)).toMatchObject({ mnemonic: "CMP", codeLabel: "int7_loop" });
    expect(at(0xd7)).toMatchObject({ mnemonic: "OUT", name: "out 52h, AL" });
    expect(at(0xe1)).toMatchObject({ mnemonic: "IRET" });
    // La de teclado no se carga: el programa no usa INT 6
    expect(at(0xc0)).toBeUndefined();
    expect(at(0xb0)).toBeUndefined();
  });
});
