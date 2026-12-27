import {
  assemble,
  type AssembleResultSuccess,
  convertSyntax,
  findMissingBrackets,
  type Syntax,
} from "@vonsim/assembler";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FIRST_STEPS_PROGRAM } from "@/components/first-steps/live";
import { changeSyntax } from "@/editor/change-syntax";
import { buildBracketWarnings } from "@/editor/diagnostics";
import { ejemplos } from "@/editor/examples/examples";
import { explainLine } from "@/editor/explain/explain";
import { store } from "@/lib/jotai";
import { getSettings, settingsAtom } from "@/lib/settings";
import { checkMission } from "@/missions/check";
import { missions } from "@/missions/missions";
import { missionBug, missionHints, missionStatement } from "@/missions/syntax";

// El setup global simula estos módulos; acá hace falta cambiar la configuración de verdad
vi.unmock("jotai");
vi.unmock("@/lib/settings");

const PROGRAMS: [string, string][] = [
  ...ejemplos.map(e => [e.nombre, e.contenido] as [string, string]),
  ...missions.map(m => [`Misión: ${m.title}`, m.starter] as [string, string]),
  ["Primeros pasos", FIRST_STEPS_PROGRAM],
];

const assembled = (source: string, syntax: Syntax) => {
  const result = assemble(source, syntax);
  expect(result.success).toBe(true);
  return result as AssembleResultSuccess;
};
const bytes = (program: AssembleResultSuccess) => ({
  code: program.instructions.map(i => [i.start.value, ...i.toBytes()]),
  data: program.data.map(d => [d.start.value, d.label, String(d.getValues())]),
});

const setSyntax = (syntax: Syntax) => store.set(settingsAtom, prev => ({ ...prev, syntax }));
afterEach(() => setSyntax("masm"));

describe("programas del simulador en NASM", () => {
  it.each(PROGRAMS)("%s: genera los mismos bytes y no tiene avisos", (_, masm) => {
    const nasm = convertSyntax(masm, "nasm");
    const program = assembled(nasm, "nasm");
    expect(bytes(program)).toEqual(bytes(assembled(masm, "masm")));
    expect(findMissingBrackets(program.instructions, program.data)).toEqual([]);
    expect(nasm).not.toMatch(/\b(OFFSET|PTR)\b/i);
    expect(bytes(assembled(convertSyntax(nasm, "masm"), "masm"))).toEqual(bytes(program));
  });

  it("las misiones no nombran OFFSET y se pueden cumplir en NASM", () => {
    for (const m of missions) {
      expect(missionStatement(m, "nasm"), m.id).not.toMatch(/OFFSET/);
      expect(missionBug(m, "nasm") ?? "", m.id).not.toMatch(/OFFSET/);
      expect(missionHints(m, "nasm").join("\n"), m.id).not.toMatch(/OFFSET/);
    }
    const suma = missions.find(m => m.id === "suma")!;
    const code = (body: string) => suma.starter.replace("HLT", `${body}\nHLT`);
    expect(checkMission(suma, code("MOV AL, [A]\nADD AL, [B]"), "nasm").ok).toBe(true);
    expect(checkMission(suma, code("MOV AL, A\nADD AL, B"), "nasm").ok).toBe(false);
  });
});

describe("cambiar la sintaxis", () => {
  let text: string;
  beforeEach(() => {
    localStorage.clear();
    (window as any).codemirror = {
      state: { doc: { toString: () => text } },
      dispatch: ({ changes }: any) => {
        if (changes) text = changes.insert;
      },
    };
  });
  afterEach(() => {
    delete (window as any).codemirror;
  });

  it("convierte el programa abierto y lo recupera igual al volver", () => {
    const original = "x DB 1\n; Usá OFFSET x\nMOV AL, x ; dato\nMOV BL, OFFSET x\nHLT";
    text = original;
    changeSyntax("nasm");
    expect(getSettings().syntax).toBe("nasm");
    expect(text).toBe("x DB 1\n; Usá x\nMOV AL, [x] ; dato\nMOV BL, x\nHLT");
    changeSyntax("masm");
    expect(text).toBe(original);
  });

  it("convierte también el código guardado de las misiones", () => {
    text = "HLT";
    localStorage.setItem("vonsim8-mission-code-suma", "A DB 5\nMOV AL, A");
    changeSyntax("nasm");
    expect(localStorage.getItem("vonsim8-mission-code-suma")).toBe("A DB 5\nMOV AL, [A]");
  });
});

describe("ficha y avisos en NASM", () => {
  it("distingue el dato de la dirección", () => {
    setSyntax("nasm");
    const src = 'MOV AL, [x]\nMOV BL, x\nMOV BL, msj\nMOV AL, 4\nINT 7\nHLT\nx DB 7\nmsj DB "Hola"';
    const value = explainLine(src, 1)!;
    expect(value.what).toContain("el valor de `[x]`");
    expect(value.example?.after[0].value).toBe("07h");
    const address = explainLine(src, 2)!;
    expect(address.what).toContain("la dirección de `x`");
    expect(address.example?.note).toContain("[x]");
    expect(explainLine(src, 5)!.example?.after[0].value).toBe('"Hola"');
  });

  it("el aviso muestra la variable como la escribió el alumno", () => {
    const src = "MOV AL, dato + 1\nHLT\ndato DB 1, 2";
    const { instructions, data } = assembled(src, "nasm");
    const [warning] = buildBracketWarnings(findMissingBrackets(instructions, data), src, "es");
    expect(warning).toMatchObject({ severity: "warning", line: 1 });
    expect(warning.message).toContain("la dirección de dato");
    expect(warning.message).toContain("[dato + 1]");
  });
});
