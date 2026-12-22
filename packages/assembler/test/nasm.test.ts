import { describe, expect, it } from "vitest";

import {
  assemble,
  type AssembleResultError,
  type AssembleResultSuccess,
  convertMentions,
  convertSyntax,
  findMissingBrackets,
  type Syntax,
} from "../src";

const DATA = "\nHLT\nx DB 7, 8\nw DW 7\nN EQU 3";

function program(source: string, syntax: Syntax) {
  const result = assemble(source, syntax);
  if (!result.success) throw (result as AssembleResultError).errors[0];
  return result as AssembleResultSuccess;
}
const bytes = (source: string, syntax: Syntax) =>
  program(source + DATA, syntax).instructions.map(i => [...i.toBytes()]);
const errorCode = (source: string, syntax: Syntax) => {
  const result = assemble(source + DATA, syntax);
  return result.success ? null : (result as AssembleResultError).errors[0].code;
};

const PAIRS: [masm: string, nasm: string][] = [
  ["MOV AL, x", "MOV AL, [x]"],
  ["MOV AL, x + 1", "MOV AL, [x + 1]"],
  ["MOV BL, OFFSET x", "MOV BL, x"],
  ["mov bl, offset x + 1", "mov bl, x + 1"],
  ["MOV x, AL", "MOV [x], AL"],
  ["MOV x, 5", "MOV [x], 5"],
  ["MOV x, OFFSET x", "MOV [x], x"],
  ["ADD AL, x", "ADD AL, [x]"],
  ["INC x", "INC [x]"],
  ["MOV AL, N", "MOV AL, N"],
  ["MOV AL, [BL]", "MOV AL, [BL]"],
  ["MOV [BL], 5", "MOV [BL], 5"],
  ["INC BYTE PTR [BL]", "INC BYTE [BL]"],
  ["MOV AL, [12h]", "MOV AL, [12h]"],
  ["MOV AX, w", "MOV AX, [w]"],
  ["MOV w, 5", "MOV WORD [w], 5"],
  ["inc w", "inc word [w]"],
  ["MOV AL, BYTE PTR [OFFSET w]", "MOV AL, BYTE [w]"],
  ["lazo: CMP AL, x", "lazo: CMP AL, [x]"],
];

describe("NASM", () => {
  it.each(PAIRS)("«%s» y «%s» generan los mismos bytes", (masm, nasm) => {
    expect(bytes(nasm, "nasm")).toEqual(bytes(masm, "masm"));
  });

  it("supone 8 bits si no se indica el tamaño", () => {
    expect(bytes("INC [BL]", "nasm")).toEqual(bytes("INC BYTE [BL]", "nasm"));
    expect(bytes("MOV BYTE [x], 5", "nasm")).toEqual(bytes("MOV [x], 5", "nasm"));
  });

  it("explica los errores típicos de quien viene de MASM", () => {
    expect(errorCode("MOV BL, OFFSET x", "nasm")).toBe("nasm-no-offset");
    expect(errorCode("MOV BYTE PTR [x], 5", "nasm")).toBe("nasm-no-ptr");
    expect(errorCode("MOV x, AL", "nasm")).toBe("nasm-missing-brackets");
    expect(errorCode("INC x", "nasm")).toBe("nasm-missing-brackets");
    expect(errorCode("MOV N, AL", "nasm")).toBe("destination-cannot-be-immediate");
    expect(errorCode("MOV AL, nada", "nasm")).toBe("label-not-found");
  });

  it("MASM sigue sin aceptar [x]", () => {
    expect(errorCode("MOV AL, [x]", "masm")).toBe("label-should-be-a-number");
  });
});

describe("convertSyntax", () => {
  const convert = (line: string, to: Syntax) => convertSyntax(line + DATA, to).split("\n")[0];

  it.each(PAIRS)("convierte «%s» ↔ «%s»", (masm, nasm) => {
    expect(convert(masm, "nasm")).toBe(nasm);
    expect(bytes(convert(nasm, "masm"), "masm")).toEqual(bytes(masm, "masm"));
  });

  it("agrega el tamaño que MASM necesita", () => {
    expect(convert("INC [BL]", "masm")).toBe("INC BYTE PTR [BL]");
    expect(convert("INC [x]", "masm")).toBe("INC x");
    expect(convert("MOV [w], 5", "masm")).toBe("MOV [OFFSET w], 5");
  });

  it("mantiene los comentarios alineados y convierte lo que mencionan", () => {
    expect(convert("MOV AL, x     ; copia x", "nasm")).toBe("MOV AL, [x]   ; copia x");
    expect(convert("; probá MOV AL, x y después INC AL", "nasm")).toBe(
      "; probá MOV AL, [x] y después INC AL",
    );
    expect(convert('m DB "MOV AL, x; no"', "nasm")).toBe('m DB "MOV AL, x; no"');
  });

  it("no toca las líneas a medio escribir ni los saltos", () => {
    expect(convert("MOV AL, 'x", "nasm")).toBe("MOV AL, 'x");
    expect(convert("MOV AL,", "nasm")).toBe("MOV AL,");
    expect(convert("JMP fin", "nasm")).toBe("JMP fin");
    expect(convert("", "nasm")).toBe("");
  });

  it("convierte las instrucciones mencionadas en un texto", () => {
    const data = "TABLA DB 1\ny DB 2";
    expect(convertMentions("OFFSET TABLA es la dirección. MOV AL, TABLA.", data, "nasm")).toBe(
      "TABLA es la dirección. MOV AL, [TABLA].",
    );
    expect(convertMentions("Usá INC y DEC", data, "nasm")).toBe("Usá INC y DEC");
  });
});

describe("findMissingBrackets", () => {
  const labels = (source: string) => {
    const { instructions, data } = program(source + DATA, "nasm");
    return findMissingBrackets(instructions, data).map(m => m.label);
  };

  it("avisa si parece que faltan los corchetes", () => {
    expect(labels("MOV AL, x")).toEqual(["X"]);
    expect(labels("MOV AL, x\nMOV [w], AL")).toEqual(["X"]);
    expect(labels("ADD AL, x + 1")).toEqual(["X"]);
    expect(labels("MOV BL, x")).toEqual(["X"]); // nadie usa [BL]
  });

  it("no avisa si la dirección se usa como puntero o va a un puerto", () => {
    expect(labels("MOV BL, x\nMOV AL, [BL]")).toEqual([]);
    expect(labels("MOV BL, x\nMOV AL, 1\nINT 7")).toEqual([]);
    expect(labels("MOV AL, x\nOUT 60h, AL")).toEqual([]);
    expect(labels("MOV AL, [x]\nMOV AL, N")).toEqual([]);
    expect(labels("MOV AL, x\nMOV [w], AL\nMOV BL, [w]")).toEqual([]);
  });
});
