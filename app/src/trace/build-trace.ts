import {
  assemble,
  type AssembleResultError,
  type AssembleResultSuccess,
  type Syntax,
} from "@vonsim/assembler";
import { Simulator, type SimulatorEvent } from "@vonsim/simulator";

import { explainStep } from "@/computer/cpu/cycle-explanations";
import type { MainPhase } from "@/computer/cpu/cycle-phase";
import {
  executeSteps,
  FETCH_STEPS,
  type Flags,
  type InstructionInfo,
} from "@/computer/cpu/next-step";
import { instructionText } from "@/computer/memory/instruction-text";

/** Registros que el alumno completa, en el orden de las columnas. */
export const TRACE_REGISTERS = ["IP", "MAR", "MBR", "IR"] as const;
export type TraceRegister = (typeof TRACE_REGISTERS)[number];
export type TraceValues = Record<TraceRegister, number>;

/** Registros que se muestran como ayuda: hacen falta para saber qué llega a los otros. */
export const CONTEXT_REGISTERS = ["AL", "BL", "CL", "DL", "SP", "ri", "id"] as const;
export type ContextRegister = (typeof CONTEXT_REGISTERS)[number];

/** Lo que tiene la computadora entre un paso y el siguiente. */
export type TraceState = {
  registers: TraceValues & Record<ContextRegister, number>;
  flags: Flags;
  memory: readonly number[];
};

export type TraceStep = {
  /** Número de instrucción ejecutada (desde 0) y su texto, como lo escribió el alumno. */
  instruction: number;
  text: string;
  /** Dirección donde empieza la instrucción. */
  address: number;
  /** Número de paso dentro de la instrucción, desde 1. */
  cycle: number;
  phase: Exclude<MainPhase, "Interrupción">;
  /** El paso, con la notación de transferencia de registros. */
  action: string;
  explanation: string | null;
  before: TraceState;
  after: TraceState;
};

/** Renglón de la memoria del programa: una instrucción o una variable, con sus bytes. */
export type TraceMemoryRow = {
  address: number;
  length: number;
  text: string;
  kind: "code" | "data" | "stack";
};

export type Trace = {
  steps: TraceStep[];
  rows: TraceMemoryRow[];
  /** Registros de ayuda que usa este programa. */
  context: ContextRegister[];
  /** El programa tiene saltos condicionales: hacen falta los flags. */
  usesFlags: boolean;
  /** Dónde termina la tabla: en HLT, por ser larga o en algo que no se puede seguir acá. */
  end: "halt" | "limit" | "unsupported";
  /** Instrucción que no se puede seguir, si `end` es "unsupported". */
  stoppedAt?: string;
};

/** Un solo tipo (no una unión): la app compila sin strictNullChecks. */
export type TraceResult = { trace: Trace | null; error?: string };

/** Pasos como máximo: más que esto no se completa a mano. Se corta al terminar una instrucción. */
export const MAX_STEPS = 60;
/** Eventos como máximo por instrucción del simulador (ninguna llega ni cerca). */
const MAX_EVENTS = 20_000;

const READ = "MBR ← read(Memoria[MAR])";
const WRITE = "write(Memoria[MAR]) ← MBR";

/** OUT no está en next-step.ts porque el modo práctica no pregunta por la E/S. */
function stepsOf(info: InstructionInfo, flags: Flags): string[] | null {
  if (info.name === "HLT") return [];
  if (info.name === "OUT") {
    const send = ["MBR ← AL", "write(E/S[MAR]) ← MBR"];
    return info.operands[0].toUpperCase() === "DL"
      ? ["MAR ← DL", ...send]
      : ["MAR ← IP", `${READ} | IP ← IP + 1`, "MAR ← MBR", ...send];
  }
  return executeSteps(info, flags);
}

function stateOf(simulator: Simulator, internal: { ri: number; id: number }): TraceState {
  const { cpu, memory } = simulator.getComputerState()!;
  const values = cpu as Record<string, number>;
  const low = (name: string) => values[name] & 0xff;
  const flag = (bit: number) => ((values.FLAGS >> bit) & 1) === 1;
  return {
    registers: {
      IP: low("IP"),
      MAR: low("MAR"),
      MBR: low("MBR"),
      IR: low("IR"),
      AL: low("AX"),
      BL: low("BX"),
      CL: low("CX"),
      DL: low("DX"),
      SP: low("SP"),
      ...internal,
    },
    flags: { ZF: flag(0), CF: flag(1), OF: flag(2), SF: flag(3) },
    memory: memory as number[],
  };
}

/**
 * Hace un paso. Las transferencias se resuelven acá; el resultado de la ALU se
 * toma de `final` (cómo quedó todo en el simulador al terminar la instrucción),
 * para no volver a escribir las cuentas.
 */
function apply(action: string, before: TraceState, final: TraceState): TraceState {
  const registers = { ...before.registers };
  let { flags, memory } = before;
  const names = registers as Record<string, number>;
  // Las partes de un paso ocurren a la vez: todas leen los valores de antes
  const old = before.registers as Record<string, number>;

  for (const part of action.split(" | ")) {
    const copy = /^(\w+) ← (\w+)$/.exec(part);
    const count = /^(IP|SP) ← \1 ([+-]) 1$/.exec(part);
    const alu = /^(\w+) ← /.exec(part);
    if (part === READ) names.MBR = before.memory[old.MAR];
    else if (part === WRITE) {
      const next = [...memory];
      next[old.MAR] = old.MBR;
      memory = next;
    } else if (part.startsWith("write(") || part.startsWith("update(Flags")) continue;
    else if (part === "update(FLAGS)") flags = final.flags;
    else if (count) names[count[1]] = (old[count[1]] + (count[2] === "+" ? 1 : 255)) & 0xff;
    else if (copy) names[copy[1]] = old[copy[2]];
    else if (part.startsWith("DL:AL ← ")) {
      names.AL = final.registers.AL;
      names.DL = final.registers.DL;
    } else if (alu) {
      // El resultado queda en un registro o, si va a la memoria, primero en MBR
      names[alu[1]] =
        alu[1] === "MBR"
          ? final.memory[old.MAR]
          : (final.registers as Record<string, number>)[alu[1]];
    }
  }
  return { registers, flags, memory };
}

/** La cuenta de los pasos tiene que coincidir con lo que hizo el simulador. */
function matches(state: TraceState, final: TraceState): boolean {
  const same = (["IP", "AL", "BL", "CL", "DL", "SP"] as const).every(
    name => state.registers[name] === final.registers[name],
  );
  return same && state.memory.every((byte, i) => byte === final.memory[i]);
}

function memoryRows(program: AssembleResultSuccess, source: string, steps: TraceStep[]) {
  const rows: TraceMemoryRow[] = program.instructions.map(i => ({
    address: i.start.value,
    length: i.length,
    text: instructionText(source, i.position) || i.instruction,
    kind: "code",
  }));
  for (const directive of program.data) {
    const length = directive.getValues().length;
    if (length === 0) continue;
    const label = directive.label;
    // El ensamblador guarda los nombres en mayúsculas: se muestra como se escribió
    const written = label ? new RegExp(`(?<!\\w)${label}(?!\\w)`, "i").exec(source)?.[0] : null;
    rows.push({
      address: directive.start.value,
      length,
      text: written ?? label ?? "",
      kind: "data",
    });
  }
  // Celdas de la pila (o cualquier otra) que el programa usa sin haberlas declarado
  const known = (address: number) =>
    rows.some(row => address >= row.address && address < row.address + row.length);
  for (const { action, before } of steps) {
    const { MAR, SP } = before.registers;
    if (!action.includes("Memoria[MAR]") || known(MAR)) continue;
    rows.push({ address: MAR, length: 1, text: MAR >= SP ? "pila" : "", kind: "stack" });
  }
  return rows.sort((a, b) => a.address - b.address);
}

/**
 * Tabla de seguimiento de un programa: cómo quedan los registros después de
 * cada paso del ciclo de instrucción. Corre el programa en un simulador aparte,
 * así que no toca el que se ve en pantalla.
 */
export function buildTrace(source: string, syntax: Syntax = "masm"): TraceResult {
  const assembled = assemble(source, syntax);
  if (!assembled.success) {
    const [first] = (assembled as AssembleResultError).errors;
    const detail = first?.translate("es").replace(/\.+$/, "") ?? "revisalo en el editor";
    return {
      trace: null,
      error: `El programa tiene errores: ${detail}. Corregilo en el editor y volvé a abrir la tabla.`,
    };
  }
  const program = assembled as AssembleResultSuccess;
  if (program.instructions.length === 0) {
    return { trace: null, error: "El programa todavía no tiene instrucciones para seguir." };
  }

  const usesINT = program.instructions.some(i => i.instruction === "INT");
  const simulator = new Simulator();
  simulator.loadProgram({
    program,
    data: "clean",
    devices: {
      keyboard: false,
      screen: true,
      pic: false,
      pio: null,
      handshake: null,
      trafficLight: true,
      sevenSegment: true,
      pixelDisplay: true,
      dma: false,
    },
    hasORG: program.hasORG,
    hasORG20hAtStart: program.hasORG20hAtStart,
    hasINTOrInterruptDevices: usesINT,
    mayUsePIC: program.mayUsePIC,
  });

  let state = stateOf(simulator, { ri: 0, id: 0 });
  const steps: TraceStep[] = [];
  let end: Trace["end"] = "limit";
  let stoppedAt: string | undefined;

  const cpu = simulator.startCPU();
  let event = cpu.next();
  for (let instruction = 0; end === "limit"; instruction++) {
    const start = event.value as SimulatorEvent | undefined;
    if (event.done || start?.type !== "cpu:cycle.start") {
      end = "unsupported";
      break;
    }
    const { name, operands } = start.instruction;
    const address = state.registers.IP;
    const statement = program.instructions.find(i => i.start.value === address);
    const text = (statement && instructionText(source, statement.position)) || name;

    // Correr la instrucción completa en el simulador
    let failed = false;
    for (let i = 0; i < MAX_EVENTS; i++) {
      event = cpu.next();
      const value = event.value as SimulatorEvent | undefined;
      if (value?.type === "cpu:cycle.start") break;
      // Solo HLT termina el programa: si no, hubo un error
      if (event.done) {
        failed = name.toUpperCase() !== "HLT";
        break;
      }
      if (value?.type === "cpu:error" || value?.type === "keyboard:listen-key") {
        failed = true;
        break;
      }
    }

    // Y repetirla paso por paso, para saber cómo queda cada registro en el medio
    const info = { name: name.toUpperCase(), operands };
    const execute = failed ? null : stepsOf(info, state.flags);
    const final = failed ? null : stateOf(simulator, { ri: 0, id: 0 });
    const own: TraceStep[] = [];
    let current = state;
    [...FETCH_STEPS, ...(execute ?? [])].forEach((action, index) => {
      if (!final) return;
      const after = apply(action, current, final);
      const { MAR } = after.registers;
      own.push({
        instruction,
        text,
        address,
        cycle: index + 1,
        phase: index < FETCH_STEPS.length ? "Búsqueda" : "Ejecución",
        action,
        explanation: explainStep(action, {
          stage: index < FETCH_STEPS.length ? "Captación" : "Ejecución",
          instruction: info.name,
          marAddress: MAR,
        }),
        before: current,
        after,
      });
      current = after;
    });

    if (!execute || !matches(current, final)) {
      end = "unsupported";
      stoppedAt = text;
      break;
    }
    if (steps.length > 0 && steps.length + own.length > MAX_STEPS) break;
    steps.push(...own);
    state = current;
    if (info.name === "HLT") end = "halt";
  }

  if (steps.length === 0) {
    return {
      trace: null,
      error: `La tabla no puede seguir ${stoppedAt ?? "este programa"}: usa dispositivos o interrupciones. Probá con un programa que trabaje con registros y memoria.`,
    };
  }

  const actions = steps.map(step => step.action).join(" | ");
  const mentions = (name: string) => new RegExp(`\\b${name}\\b`).test(actions);
  return {
    trace: {
      steps,
      rows: memoryRows(program, source, steps),
      context: CONTEXT_REGISTERS.filter(mentions),
      usesFlags: steps.some(step => /^J(?!MP)/i.test(step.text)),
      end,
      stoppedAt,
    },
  };
}
