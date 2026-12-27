import { convertSyntax } from "@vonsim/assembler";
import { describe, expect, it } from "vitest";

import { ejemplos } from "@/editor/examples/examples";
import { missions } from "@/missions/missions";

import { buildTrace, MAX_STEPS, TRACE_REGISTERS } from "./build-trace";
import { checkStep, completeStep, resumeProgress, startProgress } from "./progress";

const trace = (source: string) => {
  const result = buildTrace(source);
  expect(result.error).toBeUndefined();
  return result.trace!;
};

/** "IP MAR MBR IR" después de cada paso, en hexadecimal. */
const table = (source: string) =>
  trace(source).steps.map(step =>
    TRACE_REGISTERS.map(r =>
      step.after.registers[r].toString(16).toUpperCase().padStart(2, "0"),
    ).join(" "),
  );

describe("buildTrace", () => {
  it("sigue una variable desde la memoria hasta el registro", () => {
    const { steps, rows, context, end } = trace("A DB 9\nMOV AL, A\nHLT");
    const address = rows.find(row => row.text === "A")!.address;
    const code = rows.find(row => row.text === "MOV AL, A")!;
    const [opcode, operand] = steps[0].before.memory.slice(code.address);
    expect(operand).toBe(address);
    expect(steps.slice(0, 8).map(s => TRACE_REGISTERS.map(r => s.after.registers[r]))).toEqual([
      [code.address, code.address, 0, 0],
      [code.address + 1, code.address, opcode, 0],
      [code.address + 1, code.address, opcode, opcode],
      [code.address + 1, code.address + 1, opcode, opcode],
      [code.address + 2, code.address + 1, address, opcode],
      [code.address + 2, address, address, opcode],
      [code.address + 2, address, 9, opcode],
      [code.address + 2, address, 9, opcode],
    ]);
    expect(steps[7].after.registers.AL).toBe(9);
    expect(steps.map(s => s.phase).filter(p => p === "Búsqueda")).toHaveLength(6);
    expect(context).toEqual(["AL"]);
    expect(end).toBe("halt");
  });

  it("escribe en la memoria y usa el resultado de la ALU", () => {
    const { steps, rows } = trace("A DB 9\nADD A, 5\nHLT");
    const { address } = rows.find(row => row.text === "A")!;
    const write = steps.find(step => step.action.startsWith("write"))!;
    expect(write.before.registers).toMatchObject({ MAR: address, MBR: 14, ri: address, id: 5 });
    expect([write.before.memory[address], write.after.memory[address]]).toEqual([9, 14]);
  });

  it("un salto cambia IP solo si se cumple", () => {
    const jump = (value: number) =>
      trace(`MOV AL, ${value}\nCMP AL, 5\nJZ Fin\nMOV BL, 1\nFin: HLT`);
    const last = (value: number) => jump(value).steps.filter(s => s.text === "JZ Fin");
    expect(last(5).at(-1)!.action).toBe("IP ← MBR");
    expect(last(5)).toHaveLength(last(4).length + 1);
    expect(jump(5).usesFlags).toBe(true);
  });

  it("muestra la pila y sigue CALL y RET", () => {
    const { rows, context, end } = trace(
      "MOV AL, 3\nPUSH AL\nCALL Rutina\nPOP BL\nHLT\nRutina: RET",
    );
    expect(rows.filter(row => row.kind === "stack").map(row => row.text)).toEqual(["pila", "pila"]);
    expect(context).toEqual(["AL", "BL", "SP", "ri"]);
    expect(end).toBe("halt");
  });

  it("corta los bucles largos al terminar una instrucción", () => {
    const { steps, end } = trace("Otra: MOV AL, 1\nJMP Otra\nHLT");
    expect(end).toBe("limit");
    expect(steps.length).toBeLessThanOrEqual(MAX_STEPS);
    expect(steps.at(-1)!.cycle).toBe(6);
  });

  it("se detiene antes de lo que no puede seguir", () => {
    const result = trace('MOV BL, OFFSET m\nINT 7\nHLT\nm DB "a"');
    expect(result).toMatchObject({ end: "unsupported", stoppedAt: "INT 7" });
    expect(result.steps.at(-1)!.text).toBe("MOV BL, OFFSET m");
    expect(buildTrace("IN AL, 30h\nHLT")).toMatchObject({ trace: null });
    expect(buildTrace("MOV AL,").error).toContain("tiene errores");
    expect(buildTrace("").error).toBeDefined();
  });

  it("sigue OUT", () => {
    const { steps, end } = trace("MOV AL, 4\nOUT 50h, AL\nHLT");
    expect(end).toBe("halt");
    const out = steps.filter(step => step.text === "OUT 50h, AL");
    expect(out.at(-1)!.after.registers).toMatchObject({ MAR: 0x50, MBR: 4 });
  });

  it("los ejemplos solo se cortan en instrucciones de E/S o interrupciones", () => {
    for (const { nombre, contenido } of ejemplos) {
      const { trace: result } = buildTrace(contenido);
      if (result?.end !== "unsupported") continue;
      expect(result.stoppedAt, nombre).toMatch(/^(INT|IN|OUT|IRET|DIV)\b/i);
    }
  });

  it("cada paso empieza donde terminó el anterior", () => {
    const { steps } = trace("MOV AL, 1\nMOV BL, AL\nHLT");
    for (let i = 1; i < steps.length; i++) expect(steps[i].before).toBe(steps[i - 1].after);
    expect(table("MOV AL, 1\nHLT")).toHaveLength(9);
  });
});

describe("misiones de seguimiento", () => {
  const list = missions.filter(m => m.trace);

  it.each(list.map(m => [m.id, m.starter]))("%s llega a HLT en pocos pasos", (_, starter) => {
    const { steps, end } = trace(starter);
    expect(end).toBe("halt");
    expect(steps.length).toBeLessThanOrEqual(24);
    // En NASM el programa es otro texto, pero la tabla es la misma
    const nasm = buildTrace(convertSyntax(starter, "nasm"), "nasm").trace!;
    expect(nasm.steps.map(s => s.after)).toEqual(steps.map(s => s.after));
  });

  it("son las del nivel Seguimiento", () => {
    expect(list).toHaveLength(6);
    for (const m of missions) expect(Boolean(m.trace), m.id).toBe(m.level === "seguimiento");
  });
});

describe("corrección de la tabla", () => {
  const { steps } = trace("A DB 9\nMOV AL, A\nHLT");
  const read = steps[1]; // MBR ← read(Memoria[MAR]) | IP ← IP + 1
  const ip = read.after.registers.IP.toString(16);
  const mbr = read.after.registers.MBR.toString(16);

  it("acepta el valor sin el cero de adelante y las celdas que no cambian vacías", () => {
    expect(checkStep(read, { IP: ip, MBR: mbr })).toEqual([]);
    expect(checkStep(steps[7], {})).toEqual([]);
    const mar = read.before.registers.MAR.toString(16);
    expect(checkStep(read, { IP: ip, MBR: mbr, MAR: mar })).toEqual([]);
  });

  it("marca cada celda mal, sin decir el valor", () => {
    const errors = checkStep(read, { MBR: "FF", IR: "33" });
    expect(errors.map(e => e.message)).toEqual([
      "IP cambia en este paso.",
      "MBR cambia, pero no queda en FF.",
      "IR no cambia en este paso.",
    ]);
  });

  it("cuenta los aciertos y retoma solo el avance del mismo programa", () => {
    let progress = completeStep(startProgress("x"));
    progress = completeStep({ ...progress, misses: 1 });
    progress = completeStep(progress, true);
    expect(progress).toEqual({ source: "x", done: 3, firstTry: 1, revealed: 1, misses: 0 });
    const t = trace("MOV AL, 1\nHLT");
    expect(resumeProgress(progress, "x", t)).toBe(progress);
    expect(resumeProgress(progress, "y", t)).toEqual(startProgress("y"));
    expect(resumeProgress({ source: "x", done: 99 }, "x", t)).toEqual(startProgress("x"));
    expect(resumeProgress("roto", "x", t)).toEqual(startProgress("x"));
  });
});
