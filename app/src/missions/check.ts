import {
  assemble,
  type AssembleResultError,
  type AssembleResultSuccess,
  type Syntax,
} from "@vonsim/assembler";
import { Byte } from "@vonsim/common/byte";
import { Simulator, type SimulatorEvent } from "@vonsim/simulator";

import type { Mission, MissionData, MissionRegister, MissionResult } from "./types";

/** Eventos como máximo por caso: alcanza de sobra para las misiones y corta bucles infinitos. */
export const MAX_EVENTS = 50_000;

type DataDirective = AssembleResultSuccess["data"][number];

const hex = (n: number) => `${(n & 0xff).toString(16).toUpperCase().padStart(2, "0")}h`;
/** En decimal (como se escriben los datos en el código) y en hexa (como los muestra la memoria). */
const show = (n: number) => `${n & 0xff} (${hex(n)})`;

/**
 * "A = 10 · B = 20" o "TABLA = 0, 3, 0", en decimal como en el código inicial.
 * Las variables de texto van entre comillas: MSG = "Hola!".
 */
export function describeData(data: MissionData, textInputs: string[] = []): string {
  return Object.entries(data)
    .map(([name, values]) =>
      textInputs.includes(name)
        ? `${name} = "${String.fromCharCode(...values)}"`
        : `${name} = ${values.map(v => v & 0xff).join(", ")}`,
    )
    .join(" · ");
}

/** "PUSH", "PUSH y POP", "INT, IRET y OUT". */
function listWords(words: string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} y ${words[words.length - 1]}`;
}

function lineOf(source: string, offset: number): number {
  return source.slice(0, Math.max(0, offset)).split("\n").length;
}

function findVariable(program: AssembleResultSuccess, name: string): DataDirective | undefined {
  const upper = name.toUpperCase();
  return program.data.find(d => d.label?.toUpperCase() === upper);
}

/**
 * Programa igual al del alumno, pero con otros valores en las variables de entrada.
 * La memoria solo usa `start`, `size` y `getValues()` de cada directiva.
 */
function withInputs(program: AssembleResultSuccess, data: MissionData): AssembleResultSuccess {
  const replaced = program.data.map(directive => {
    const name = directive.label?.toUpperCase();
    const values = name ? data[name] : undefined;
    if (!values) return directive;
    const bytes = values.map(v => Byte.fromUnsigned(v & 0xff, 8));
    return {
      start: directive.start,
      size: directive.size,
      label: directive.label,
      getValues: () => bytes,
    } as unknown as DataDirective;
  });
  return { ...program, data: replaced };
}

type RunOutcome =
  | {
      kind: "halted";
      registers: Record<MissionRegister, number>;
      memory: number[];
      trafficLight: number;
      screen: string;
    }
  | { kind: "error"; message: string }
  | { kind: "timeout" };

function run(program: AssembleResultSuccess): RunOutcome {
  const simulator = new Simulator();
  const usesINT = program.instructions.some(i => i.instruction === "INT");
  simulator.loadProgram({
    program,
    data: "clean",
    devices: {
      // La pantalla se conecta para las misiones con INT 7.
      keyboard: usesINT,
      screen: usesINT,
      pic: false,
      pio: null,
      handshake: null,
      trafficLight: true,
      sevenSegment: true,
      dma: false,
    },
    hasORG: program.hasORG,
    hasORG20hAtStart: program.hasORG20hAtStart,
    hasINTOrInterruptDevices: usesINT,
    mayUsePIC: program.mayUsePIC,
  });

  const cpu = simulator.startCPU();
  for (let i = 0; i < MAX_EVENTS; i++) {
    const step = cpu.next();
    if (step.done) {
      const state = simulator.getComputerState()!;
      const cpuState = state.cpu as Record<string, number>;
      return {
        kind: "halted",
        registers: {
          AL: cpuState.AX & 0xff,
          BL: cpuState.BX & 0xff,
          CL: cpuState.CX & 0xff,
          DL: cpuState.DX & 0xff,
        },
        memory: state.memory as number[],
        trafficLight: Number(state.io.trafficLight ?? 0) & 0xff,
        screen: (state.io.screen as { output: string } | null)?.output ?? "",
      };
    }
    const event = step.value as SimulatorEvent;
    if (event.type === "cpu:error") {
      if (event.error.code === "no-instruction") {
        return {
          kind: "error",
          message:
            "La CPU llegó a una celda sin instrucción y se detuvo. ¿Te faltó HLT al final del programa?",
        };
      }
      return { kind: "error", message: `El programa dio un error: ${event.error.translate("es")}` };
    }
    // Las misiones no usan teclado: si el programa lo espera, no va a terminar nunca.
    if (event.type === "keyboard:listen-key") {
      return {
        kind: "error",
        message: "El programa se quedó esperando una tecla. Esta misión no usa el teclado.",
      };
    }
  }
  return { kind: "timeout" };
}

/**
 * Corre el programa del alumno con cada juego de datos de la misión y dice si
 * cumple el objetivo. Al probar con distintos datos, un programa que deja el
 * resultado escrito a mano no pasa.
 */
export function checkMission(
  mission: Mission,
  source: string,
  syntax: Syntax = "masm",
): MissionResult {
  const total = mission.cases.length;
  const fail = (message: string, data: MissionData | null, passed = 0): MissionResult => ({
    ok: false,
    message,
    data,
    passed,
    total,
  });

  const assembled = assemble(source, syntax);
  if (!assembled.success) {
    const [first] = (assembled as AssembleResultError).errors;
    const where = first?.position ? ` (línea ${lineOf(source, first.position.start)})` : "";
    return fail(
      `El programa tiene errores${where}: ${first?.translate("es") ?? "revisalo en el editor"}.`,
      null,
    );
  }
  const program = assembled as AssembleResultSuccess;

  for (const [name, length] of Object.entries(mission.inputs)) {
    const variable = findVariable(program, name);
    if (!variable) {
      return fail(
        `No encontré la variable ${name}. No la borres ni le cambies el nombre: la misión la usa para probar tu programa.`,
        null,
      );
    }
    const bytes = variable.getValues().length;
    if (bytes !== length) {
      return fail(
        `${name} tiene que tener ${length} valor${length === 1 ? "" : "es"} y tiene ${bytes}. Podés cambiar los valores, pero no la cantidad.`,
        null,
      );
    }
  }
  const missing = (mission.requires ?? []).filter(
    name => !program.instructions.some(i => i.instruction === name),
  );
  if (missing.length > 0) {
    return fail(
      `Esta misión pide usar ${listWords(mission.requires!)}, y tu programa no usa ${listWords(missing)}.`,
      null,
    );
  }
  for (const name of mission.outputs ?? []) {
    if (!findVariable(program, name)) {
      return fail(`Falta la variable ${name}, donde tiene que quedar el resultado.`, null);
    }
  }

  let passed = 0;
  for (const data of mission.cases) {
    const outcome = run(withInputs(program, data));
    if (outcome.kind === "error") return fail(outcome.message, data, passed);
    if (outcome.kind === "timeout") {
      return fail(
        "El programa no terminó: puede que un bucle no corte nunca o que falte HLT.",
        data,
        passed,
      );
    }

    const expected = mission.expected(data);
    for (const [register, value] of Object.entries(expected.registers ?? {})) {
      const got = outcome.registers[register as MissionRegister];
      if (got !== (value & 0xff)) {
        return fail(
          `${register} tenía que terminar en ${show(value)}, pero quedó en ${show(got)}.`,
          data,
          passed,
        );
      }
    }
    for (const [name, value] of Object.entries(expected.memory ?? {})) {
      const address = findVariable(program, name)!.start.value;
      const got = outcome.memory[address];
      if (got !== (value & 0xff)) {
        return fail(
          `La variable ${name} tenía que terminar en ${show(value)}, pero quedó en ${show(got)}.`,
          data,
          passed,
        );
      }
    }
    if (expected.trafficLight !== undefined && outcome.trafficLight !== expected.trafficLight) {
      return fail(
        `El semáforo tenía que quedar en ${show(expected.trafficLight)}, pero quedó en ${show(outcome.trafficLight)}.`,
        data,
        passed,
      );
    }
    if (expected.screen !== undefined && outcome.screen !== expected.screen) {
      return fail(
        !/[^\s\p{Cc}]/u.test(outcome.screen)
          ? `La pantalla tenía que mostrar "${expected.screen}", pero no se ve ningún texto.`
          : `La pantalla tenía que mostrar "${expected.screen}", pero mostró "${outcome.screen}".`,
        data,
        passed,
      );
    }
    passed++;
  }

  return { ok: true, passed, total };
}
