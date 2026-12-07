import { describe, expect, it } from "vitest";

import { buildStackQuiz, type StackQuizState } from "./stack-quiz";

function state(partial: Partial<StackQuizState>): StackQuizState {
  return {
    mnemonic: "NOP",
    operand: null,
    ip: 0x10,
    sp: 0xff,
    memory: new Array(256).fill(0),
    registers: { AL: 1, BL: 2, CL: 0, DL: 0 },
    ...partial,
  };
}

const correct = (s: StackQuizState) => buildStackQuiz(s)?.options.find(o => o.correct)?.text;

describe("buildStackQuiz", () => {
  it("PUSH: SP baja y se guarda en esa celda", () => {
    expect(correct(state({ mnemonic: "PUSH", operand: "AL", sp: 0xff }))).toBe(
      "SP = FEh, en la celda FEh",
    );
  });

  it("POP: recibe el tope", () => {
    const memory = new Array(256).fill(0);
    memory[0xfd] = 0x07;
    memory[0xfe] = 0x05;
    expect(correct(state({ mnemonic: "POP", operand: "BL", sp: 0xfd, memory }))).toContain("07h");
  });

  it("CALL: guarda la instrucción siguiente", () => {
    const memory = new Array(256).fill(0);
    memory[0x21] = 0x40;
    expect(correct(state({ mnemonic: "CALL", ip: 0x20, memory }))).toContain("22h");
  });

  it("INT: usa la entrada del vector", () => {
    const memory = new Array(256).fill(0);
    memory[0x21] = 2;
    memory[2] = 0x1a;
    expect(correct(state({ mnemonic: "INT", ip: 0x20, memory }))).toBe(
      "De la entrada 2 del vector (celda 02h), que vale 1Ah",
    );
  });

  it("no pregunta POP ni RET con la pila vacía", () => {
    expect(buildStackQuiz(state({ mnemonic: "POP", operand: "AL" }))).toBeNull();
    expect(buildStackQuiz(state({ mnemonic: "RET" }))).toBeNull();
  });

  it("no pregunta por instrucciones que no usan la pila", () => {
    expect(buildStackQuiz(state({ mnemonic: "MOV" }))).toBeNull();
  });

  it("siempre da tres opciones con una sola correcta", () => {
    for (const mnemonic of ["PUSH", "CALL", "INT"]) {
      const quiz = buildStackQuiz(state({ mnemonic, operand: "AL" }));
      expect(quiz?.options).toHaveLength(3);
      expect(quiz?.options.filter(o => o.correct)).toHaveLength(1);
    }
  });
});
