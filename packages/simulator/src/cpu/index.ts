import { assemble } from "@vonsim/assembler";
import { MemoryAddress } from "@vonsim/common/address";
import { AnyByte, Byte } from "@vonsim/common/byte";

import { Component, ComponentInit } from "../component";
import { SimulatorError } from "../error";
import type { EventGenerator, SimulatorEvent } from "../events";
import { systemRoutines } from "../system-routines";
import type { InstructionType } from "./instructions";
import { statementToInstruction } from "./instructions";
import { getSyscallNumber, handleSyscall } from "./syscalls";
import type {
  ByteRegister,
  Flag,
  MARRegister,
  PartialFlags,
  PhysicalRegister,
  Register,
  RegistersMap,
  SystemRoutineMetadata,
  WordRegister,
} from "./types";
import { parseRegister } from "./utils";

/**
 * The CPU.
 * @see {@link https://ruiz-jose.github.io/VonSim8/docs/cpu/}
 *
 * It has internal registers, a memory address buffer (MAR) and a
 * memory buffer register (MBR).
 *
 * It also stores the instructions of the program. This is done to avoid
 * having to read the program from memory every time an instruction is executed,
 * which would be very inefficient.
 *
 * The function that executes the instructions is {@link CPU.run}.
 *
 * ---
 * This class is: MUTABLE
 */
export class CPU extends Component {
  #instructions: Map<number, InstructionType>;
  /** Addresses of the instructions that belong to a system routine (INT 6 and 7). */
  readonly #systemRoutines = new Map<number, SystemRoutineMetadata>();
  #registers: RegistersMap;
  #MAR: Byte<16>;
  #MBR: Byte<8>;
  #isExecutingINT7 = false;
  #isStackOperation = false;

  constructor(options: ComponentInit) {
    super(options);

    if (options.data === "unchanged") {
      // Copia: el estado de la computadora anterior no debe cambiar con esta
      this.#registers = { ...options.previous.cpu.#registers };
      this.#MAR = options.previous.cpu.#MAR;
      this.#MBR = options.previous.cpu.#MBR;
      /*} else if (options.data === "randomize") {
      this.#registers = {
        AX: Byte.random(16),
        BX: Byte.random(16),
        CX: Byte.random(16),
        DX: Byte.random(16),
        SP: Byte.random(16),
        IP: Byte.random(16),
        IR: Byte.random(8),
        ri: Byte.random(16),
        id: Byte.random(16),
        left: Byte.random(16),
        right: Byte.random(16),
        result: Byte.random(16),
        FLAGS: Byte.random(16),
      };
      this.#MAR = Byte.random(16);
      this.#MBR = Byte.random(8);*/
    } else {
      this.#registers = {
        AX: Byte.zero(16),
        BX: Byte.zero(16),
        CX: Byte.zero(16),
        DX: Byte.zero(16),
        SP: Byte.zero(16),
        IP: Byte.zero(16),
        IR: Byte.zero(8),
        ri: Byte.zero(16),
        id: Byte.zero(16),
        left: Byte.zero(16),
        right: Byte.zero(16),
        result: Byte.zero(16),
        FLAGS: Byte.zero(16),
      };
      this.#MAR = Byte.zero(16);
      this.#MBR = Byte.zero(8);
    }

    // Stack pointer starts at the "bottom" of the memory
    this.#registers.SP = Byte.fromUnsigned(MemoryAddress.MAX_ADDRESS, 16);

    // Verificar si el programa contiene la instrucción INT
    const hasINT = options.program.instructions.some(
      statement => statement.isInstruction() && statement.instruction === "INT",
    );

    // Verificar si el programa contiene la directiva ORG específicamente ORG 20h al inicio
    const hasORG20hAtStart = options.hasORG20hAtStart ?? false;

    // Verificar si el programa usa vector de interrupciones (SOLO INT o PIC)
    const hasINTOrInterruptDevices = options.hasINTOrInterruptDevices ?? hasINT;
    const hasPICConfig = options.devices.pic;

    // Detectar donde realmente empieza el código mirando las instrucciones
    const firstInstruction =
      options.program.instructions.length > 0 ? options.program.instructions[0] : null;
    const firstInstructionAddress = firstInstruction
      ? typeof firstInstruction.start === "number"
        ? firstInstruction.start
        : firstInstruction.start.value
      : 0;

    console.log("DEBUG CPU:", {
      hasINT,
      hasORG20hAtStart,
      hasORG: options.hasORG,
      hasINTOrInterruptDevices,
      hasPICConfig,
      firstInstructionAddress: "0x" + firstInstructionAddress.toString(16).padStart(2, "0"),
      devices: options.devices,
      instructionsCount: options.program.instructions.length,
      firstFewInstructions: options.program.instructions.slice(0, 3).map(i => ({
        type: i.type,
        instruction: i.isInstruction() ? i.instruction : "not-instruction",
        start:
          "0x" +
          (typeof i.start === "number" ? i.start : i.start.value).toString(16).padStart(2, "0"),
      })),
    });

    // Determinar la dirección inicial del registro IP
    let initialIP: number;
    if (hasORG20hAtStart) {
      initialIP = 0x20;
      console.log("IP set to 0x20 (hasORG20hAtStart)");
    } else if ((hasINTOrInterruptDevices || hasPICConfig) && firstInstructionAddress >= 8) {
      // Si usa INT/PIC Y el código está cargado en 0x08 o superior, usar 0x08
      initialIP = 0x08;
      console.log("IP set to 0x08 (INT/PIC + code at 08h+)");
    } else {
      // Si no usa INT/PIC O el código está en 0x00, usar donde está el código
      initialIP = firstInstructionAddress;
      console.log(
        `IP set to 0x${initialIP.toString(16).padStart(2, "0")} (first instruction address)`,
      );
    }
    this.#registers.IP = Byte.fromUnsigned(initialIP, 16);

    // Instruction register always starts at 0
    this.#registers.ri = Byte.fromUnsigned(0x0000, 16);
    // Instruction register always starts at 0
    this.#registers.id = Byte.fromUnsigned(0x0000, 16);
    // Interrupts always enabled at the start
    this.#setFlag("IF", true);

    this.#instructions = new Map();

    // Si el programa contiene instrucciones INT, inyectar las rutinas de sistema
    const hasINTInstruction = options.program.instructions.some(
      instruction => instruction.instruction === "INT",
    );

    if (hasINTInstruction) {
      // INT 6 (lectura de teclado) e INT 7 (escritura en pantalla)
      for (const [int, code] of Object.entries(systemRoutines)) {
        const result = assemble(code);
        if (!result.success) continue;

        const routineStart = Math.min(...result.instructions.map(i => i.start.value));
        for (const statement of result.instructions) {
          const instruction = statementToInstruction(statement);
          const address = instruction.start.value;
          this.#instructions.set(address, instruction);
          this.#systemRoutines.set(address, {
            int: Number(int),
            start: routineStart,
            isFirst: address === routineStart,
          });
        }
      }
    }

    // Agregar las instrucciones del programa del usuario
    for (const statement of options.program.instructions) {
      const instruction = statementToInstruction(statement);
      this.#instructions.set(instruction.start.value, instruction);
      this.#systemRoutines.delete(instruction.start.value);
    }
  }

  /**
   * CPU runner.
   * Executes one instruction at a time, yielding the micro-operations that it will execute.
   *
   * ---
   * Called by the Computer.
   */
  *run(): EventGenerator {
    // Infinite loop until computer halts
    while (true) {
      // Gets the instruction at the current IP from `this.#instructions`
      const IP = this.#registers.IP;
      const instruction = this.#instructions.get(IP.unsigned);
      const syscallNumber = getSyscallNumber(IP);

      // Detectar si estamos ejecutando la rutina INT 7 (rango 0xD0-0xE4)
      const isInINT7Range = IP.unsigned >= 0xd0 && IP.unsigned <= 0xe4;
      this.#isExecutingINT7 = isInINT7Range;

      // Si hay una instrucción en esta dirección, ejecutarla
      // incluso si es una dirección de syscall (para permitir
      // rutinas de interrupción en ensamblador)
      if (instruction) {
        // Execute the instruction, and checks if the instruction returned `false` (halt)
        const execution = instruction.execute(this.computer);
        const systemRoutine = this.#systemRoutines.get(IP.unsigned);
        if (systemRoutine) {
          // Every instruction starts by yielding "cpu:cycle.start". Mark it as part of
          // a system routine, since its position isn't from the user's program
          const { value: start } = execution.next() as IteratorYieldResult<
            Extract<SimulatorEvent, { type: "cpu:cycle.start" }>
          >;
          yield { ...start, instruction: { ...start.instruction, systemRoutine } };
        }
        const continueExecuting = yield* execution;
        if (!continueExecuting) return;
      } else if (syscallNumber !== null) {
        // Si no hay instrucción pero es una dirección de syscall,
        // manejar el syscall de forma especial
        const continueExecuting = yield* handleSyscall(this.computer, syscallNumber);
        if (!continueExecuting) return;
      } else {
        // No hay instrucción ni syscall en esta dirección
        yield {
          type: "cpu:error",
          error: new SimulatorError("no-instruction", this.#registers.IP),
        };
        return;
      }

      // DMA: si está copiando, pide el bus (HOLD) al final de la instrucción.
      // La CPU se lo cede (HLDA) y espera hasta que el DMA lo devuelve.
      if (this.computer.io.dma?.wantsBus()) {
        yield* this.computer.io.dma.useBus();
      }

      // Check for interrupts. The result is reported first, so the UI can show
      // the check (it is not a new phase: it happens at the end of execution).
      const IF = this.getFlag("IF");
      const intr = this.computer.io.pic?.isINTRActive() ?? false;
      yield { type: "cpu:int-check", intr, IF };
      if (IF && intr) {
        // Start interrupt phase
        yield { type: "cpu:cycle.interrupt" };
        const intn = yield* this.computer.io.pic.handleINTR();
        // El ID llegó por el bus de datos: queda en el MBR, y de ahí pasa a ri
        this.#MBR = intn;
        yield* this.getMBR("ri.l");
        yield* this.updateByteRegister("ri.h", Byte.zero(8));
        yield* this.startInterrupt(intn);
      }

      // End cycle and repeat
      yield { type: "cpu:cycle.end" };
    }
  }

  /**
   * Starts an interrupt routine.
   * The interrupt number should have been previously written to the ri register.
   *
   * This function will push the FLAGS and IP registers to the stack, and set the IF flag to false.
   * Then, will get the interrupt routine address from the interrupt vector table, and set the IP register to that address.
   *
   * @see {@link https://vonsim.github.io/docs/cpu/#interrupciones}
   *
   * @param number The interrupt number (0-255).
   * @returns Whether the operation was successful.
   *
   * ---
   * Called by the CPU ({@link CPU.run}).
   */
  *startInterrupt(number: Byte<8>): EventGenerator<boolean> {
    // Save machine state
    //yield* this.copyWordRegister("FLAGS", "id");
    //yield* this.copyByteRegister("FLAGS.l", "MBR");
    //yield* this.setMBR("FLAGS.l");

    if (!(yield* this.pushToStack("FLAGS.l"))) return false; // Stack overflow
    yield* this.updateFLAGS({ IF: false });
    //yield* this.copyWordRegister("IP", "id");
    //yield* this.setMBR("IP.l");
    if (!(yield* this.pushToStack("IP.l"))) return false; // Stack overflow

    // Get interrupt routine address low
    //let vector = Byte.fromUnsigned(number.unsigned * 4, 16);
    const vector = Byte.fromUnsigned(number.unsigned, 8);
    // IMPORTANTE: Actualizar ri.l DIRECTAMENTE sin generar evento cpu:register.update
    // para evitar el destello visual en el registro ri durante el ciclo 12 de INT
    this.#setRegister("ri.l", vector);
    //yield* this.getMBR("IP.l");
    // COMENTADO: Este copyByteRegister genera dos eventos innecesarios (register.update y register.copy)
    // que se quieren evitar en el ciclo 12 de INT. El valor ya está en ri.l y se usará directamente.
    // yield* this.copyByteRegister("ri.l", "IP.l");
    //console.log("Interrupt vector address:", vector);
    // yield* this.updateByteRegister("id.l", vector);
    //yield* this.copyByteRegister("id.l", "ri.l");
    yield* this.setMAR("ri");
    if (!(yield* this.useBus("mem-read"))) return false; // Error reading memory
    //yield* this.getMBR("id.l");
    yield* this.getMBR("IP.l");
    // Get interrupt routine address high
    /*vector = vector.add(1);
    yield* this.updateWordRegister("ri", vector);
    yield* this.setMAR("ri");
    if (!(yield* this.useBus("mem-read"))) return false; // Error reading memory
    yield* this.getMBR("id.h");*/

    // Update IP
    //yield* this.copyWordRegister("ri", "IP");
    //yield* this.getMBR("IP.l");
    return true;
  }

  toJSON() {
    const registers = Object.entries(this.#registers).reduce(
      (acc, [reg, value]) => ({ ...acc, [reg]: value.toJSON() }),
      {} as Record<PhysicalRegister, number>,
    );

    return {
      ...registers,
      MAR: this.#MAR.toJSON(),
      MBR: this.#MBR.toJSON(),
    };
  }

  // #=========================================================================#
  // # Register methods                                                        #
  // #=========================================================================#

  /**
   * Gets the value of the specified register.
   * @param register Either a full register or a partial register (like AL for the low part of AX).
   * @returns The value of the register.
   */
  getRegister(register: ByteRegister): Byte<8>;
  getRegister(register: WordRegister): Byte<16>;
  getRegister(register: Register): AnyByte {
    const [reg, part] = parseRegister(register);
    if (part === "low") return this.#registers[reg].low;
    else if (part === "high") return this.#registers[reg].high;
    else return this.#registers[reg];
  }

  /**
   * Sets the value of the specified register.
   * If the value size is different from the register size, an error is thrown.
   * @internal
   * @param register Either a full register or a partial register (like AL for the low part of AX).
   * @param value The value to set.
   */
  #setRegister(register: ByteRegister, value: Byte<8>): void;
  #setRegister(register: WordRegister, value: Byte<16>): void;
  #setRegister(register: Register, value: AnyByte): void {
    const [reg, part] = parseRegister(register);
    if (part === null) {
      if (this.#registers[reg].size !== value.size) {
        throw new TypeError(
          `Cannot set register ${register} with value ${value} of different size`,
        );
      }
      (this.#registers[reg] as AnyByte) = value;
    } else {
      if (!value.is8bits()) {
        throw new TypeError(
          `Cannot set register ${register} with value ${value} of different size`,
        );
      }
      if (part === "low") (this.#registers[reg] as AnyByte) = this.#registers[reg].withLow(value);
      else (this.#registers[reg] as AnyByte) = this.#registers[reg].withHigh(value);
    }
  }

  /**
   * Copies the value of a byte register to another byte register.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *copyByteRegister(src: ByteRegister, dest: ByteRegister): EventGenerator {
    const value = this.getRegister(src);
    this.#setRegister(dest, value);
    yield { type: "cpu:register.copy", size: 8, src, dest };
  }

  /**
   * Copies the value of a word register to another word register.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *copyWordRegister(src: WordRegister, dest: WordRegister): EventGenerator {
    const value = this.getRegister(src);
    this.#setRegister(dest, value.withHigh(Byte.zero(8)));
    yield { type: "cpu:register.copy", size: 16, src, dest };
  }

  /**
   * Updates the value of a byte register.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *updateByteRegister(
    register: ByteRegister,
    value: Byte<8> | ((prev: Byte<8>) => Byte<8>),
  ): EventGenerator {
    value = typeof value === "function" ? value(this.getRegister(register)) : value;
    this.#setRegister(register, value);
    yield { type: "cpu:register.update", size: 8, register, value };
  }

  /**
   * Updates the value of a word register.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *updateWordRegister(
    register: WordRegister,
    value: Byte<16> | ((prev: Byte<16>) => Byte<16>),
  ): EventGenerator {
    value = typeof value === "function" ? value(this.getRegister(register)) : value;
    this.#setRegister(register, value);
    yield { type: "cpu:register.update", size: 16, register, value };
  }

  // #=========================================================================#
  // # Flags methods                                                           #
  // #=========================================================================#

  /**
   * Returns the value of the specified flag.
   * @see {@link https://vonsim.github.io/docs/cpu/#flags}
   */
  getFlag(flag: Flag): boolean {
    switch (flag) {
      case "CF":
        return this.#registers.FLAGS.bit(1);
      case "ZF":
        return this.#registers.FLAGS.bit(0);
      case "SF":
        return this.#registers.FLAGS.bit(3);
      case "IF":
        return this.#registers.FLAGS.bit(4);
      case "OF":
        return this.#registers.FLAGS.bit(2);
      default:
        throw new TypeError(`Invalid flag ${flag}`);
    }
  }

  /**
   * Sets the value of the specified flag.
   * @internal
   * @see {@link https://vonsim.github.io/docs/cpu/#flags}
   */
  #setFlag(flag: Flag, value: boolean): void {
    switch (flag) {
      case "CF":
        this.#registers.FLAGS = this.#registers.FLAGS.withBit(1, value);
        return;
      case "ZF":
        this.#registers.FLAGS = this.#registers.FLAGS.withBit(0, value);
        return;
      case "SF":
        this.#registers.FLAGS = this.#registers.FLAGS.withBit(3, value);
        return;
      case "IF":
        this.#registers.FLAGS = this.#registers.FLAGS.withBit(4, value);
        return;
      case "OF":
        this.#registers.FLAGS = this.#registers.FLAGS.withBit(2, value);
        return;
      default:
        throw new TypeError(`Invalid flag ${flag}`);
    }
  }

  /**
   * Updates the FLAGS register.
   * @param flags The flags to update. If a flag is not specified, it will not be updated.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *updateFLAGS(flags: PartialFlags): EventGenerator {
    if (typeof flags.CF === "boolean") this.#setFlag("CF", flags.CF);
    if (typeof flags.ZF === "boolean") this.#setFlag("ZF", flags.ZF);
    if (typeof flags.SF === "boolean") this.#setFlag("SF", flags.SF);
    if (typeof flags.IF === "boolean") this.#setFlag("IF", flags.IF);
    if (typeof flags.OF === "boolean") this.#setFlag("OF", flags.OF);
    yield {
      type: "cpu:register.update",
      size: 16,
      register: "FLAGS",
      value: this.#registers.FLAGS,
    };
  }

  /**
   * Updates the FLAGS register.
   * @param flags The flags to update. If a flag is not specified, it will not be updated.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *aluExecute(operation: string, result: AnyByte, flags: PartialFlags): EventGenerator {
    this.#registers.result = result.is8bits() ? this.#registers.result.withLow(result) : result;
    if (typeof flags.CF === "boolean") this.#setFlag("CF", flags.CF);
    if (typeof flags.ZF === "boolean") this.#setFlag("ZF", flags.ZF);
    if (typeof flags.SF === "boolean") this.#setFlag("SF", flags.SF);
    if (typeof flags.IF === "boolean") this.#setFlag("IF", flags.IF);
    if (typeof flags.OF === "boolean") this.#setFlag("OF", flags.OF);
    yield {
      type: "cpu:alu.execute",
      operation,
      size: result.size,
      result: this.#registers.result,
      flags: this.#registers.FLAGS,
    };
  }

  // #=========================================================================#
  // # Bus methods                                                             #
  // #=========================================================================#

  /**
   * Sets the value of the MAR.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *setMAR(register: MARRegister): EventGenerator {
    const value = this.getRegister(register);

    // DEBUG: Log temporal para diagnóstico
    console.log(
      `[DEBUG setMAR] register=${register}, value=${value.toString("hex")} (${value.unsigned})`,
    );
    if (register === "ri") {
      console.log(
        `[DEBUG setMAR] ri.l=${this.getRegister("ri.l").toString("hex")} (${this.getRegister("ri.l").unsigned})`,
      );
      console.log(
        `[DEBUG setMAR] BL=${this.getRegister("BL").toString("hex")} (${this.getRegister("BL").unsigned})`,
      );
    }

    this.#MAR = value.withHigh(Byte.zero(8)); // Asigna el byte alto a cero
    yield { type: "cpu:mar.set", register };
  }

  /**
   * Copies the value of the MBR to another register.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *getMBR(register: ByteRegister): EventGenerator {
    this.#setRegister(register, this.#MBR);
    yield { type: "cpu:mbr.get", register };
  }

  /**
   * Sets the value of the MBR.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *setMBR(register: ByteRegister): EventGenerator {
    const value = this.getRegister(register);
    this.#MBR = value;
    yield { type: "cpu:mbr.set", register };
  }

  /**
   * Uses the bus. Analogous to set the control lines of the bus.
   *
   * @param mode
   * - `mem-read`:  Read from memory.
   *                The address should have been previously written to the MAR register.
   *                The value will be written to the MBR register.
   * - `mem-write`: Write to memory.
   *                The address should have been previously written to the MAR register.
   *                The value will be read from the MBR register.
   * - `io-read`:   Read from I/O memory.
   *                The address should have been previously written to the low part of the MAR register.
   *                The value will be written to the MBR register.
   * - `io-write`:  Read from memory.
   *                The address should have been previously written to the low part of the MAR register.
   *                The value will be written to the MBR register.
   * - `intr-read`: Read the interrupt number from the PIC.
   *                The value will be written to the MBR register.
   *
   * @returns Whether the operation was successful.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}) and the CPU.
   */
  *useBus(mode: `${"mem" | "io"}-${"read" | "write"}` | "intr-read"): EventGenerator<boolean> {
    switch (mode) {
      case "mem-read": {
        yield { type: "cpu:rd.on" };
        const value = yield* this.computer.memory.read(this.#MAR);
        if (!value) return false; // Error reading from memory
        this.#MBR = value;
        yield { type: "bus:reset" };
        return true;
      }

      case "mem-write": {
        yield { type: "cpu:wr.on" };
        const success = yield* this.computer.memory.write(this.#MAR, this.#MBR);
        if (!success) return false; // Error writing to memory
        yield { type: "bus:reset" };
        return true;
      }

      case "io-read": {
        yield { type: "cpu:iom.on" };
        const register = yield* this.computer.io.chipSelect(this.#MAR.low);
        if (!register) return false; // Error selecting i/o register
        yield { type: "cpu:rd.on" };
        const value = yield* this.computer.io.read(register);
        if (!value) return false; // Error reading from i/o
        this.#MBR = value;
        yield { type: "bus:reset" };
        return true;
      }

      case "io-write": {
        yield { type: "cpu:iom.on" };
        const register = yield* this.computer.io.chipSelect(this.#MAR.low);
        if (!register) return false; // Error selecting i/o register
        yield { type: "cpu:wr.on" };
        const success = yield* this.computer.io.write(register, this.#MBR);
        if (!success) return false; // Error writing to i/o
        yield { type: "bus:reset" };
        return true;
      }

      case "intr-read": {
        if (!this.computer.io.pic) return false; // Error reading from pic (no pic)
        const intn = yield* this.computer.io.pic.handleINTR();
        this.#MBR = intn;
        yield { type: "bus:reset" };
        return true;
      }

      default: {
        const _exhaustiveCheck: never = mode;
        return _exhaustiveCheck;
      }
    }
  }

  // #=========================================================================#
  // # Stack methods                                                           #
  // #=========================================================================#

  /**
   * Pushes a value to the stack, and updates the SP register.
   * The value is read directly from the specified register.
   * @see {@link https://vonsim.github.io/docs/cpu/#pila}
   * @param sourceRegister The register containing the value to push to the stack.
   * @param isPushInstruction Whether this is being called from a PUSH instruction (affects operation order).
   * @returns Whether the operation was successful.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}).
   */
  *pushToStack(
    sourceRegister: "AL" | "BL" | "CL" | "DL" | "id.l" | "IP.l" | "FLAGS.l",
    isPushInstruction = false,
  ): EventGenerator<boolean> {
    let SP = this.getRegister("SP");

    if (!MemoryAddress.inRange(SP.unsigned - 1)) {
      yield { type: "cpu:error", error: new SimulatorError("stack-overflow") };
      return false;
    }

    // Marcar que estamos haciendo una operación de stack
    this.#isStackOperation = true;

    if (isPushInstruction) {
      // Para la instrucción PUSH: MAR -> MBR -> write -> SP--
      yield* this.setMBR(sourceRegister);
      SP = SP.add(-1);
      yield* this.updateWordRegister("SP", SP);
      yield* this.setMAR("SP");
      if (!(yield* this.useBus("mem-write"))) return false; // Error writing to memory
    } else {
      // Para otras instrucciones (INT, CALL, etc.): SP-- -> MBR -> MAR -> write
      SP = SP.add(-1);
      yield* this.updateWordRegister("SP", SP);
      yield* this.setMBR(sourceRegister);
      yield* this.setMAR("SP");
      if (!(yield* this.useBus("mem-write"))) return false; // Error writing to memory
    }

    // Desmarcar la operación de stack
    this.#isStackOperation = false;

    if (!MemoryAddress.inRange(SP.unsigned - 1)) {
      yield { type: "cpu:error", error: new SimulatorError("stack-overflow") };
      return false;
    }

    return true;
  }

  /**
   * Pops a value from the stack, and updates the SP register.
   * This value will be written directly to the specified register.
   * @see {@link https://vonsim.github.io/docs/cpu/#pila}
   * @param sourceRegister The register where the popped value will be written.
   * @returns Whether the operation was successful.
   *
   * ---
   * Called by the instructions ({@link InstructionType.execute}).
   */
  *popFromStack(
    sourceRegister: "AL" | "BL" | "CL" | "DL" | "id.l" | "IP.l" | "FLAGS.l",
  ): EventGenerator<boolean> {
    let SP = this.getRegister("SP");

    if (!MemoryAddress.inRange(SP)) {
      yield { type: "cpu:error", error: new SimulatorError("stack-underflow") };
      return false;
    }
    /* SP = SP.add(1);
    yield* this.updateWordRegister("SP", SP);
    yield* this.setMAR("SP");
    if (!(yield* this.useBus("mem-read"))) return false; // Error reading memory
    yield* this.getMBR(sourceRegister);*/

    yield* this.setMAR("SP");
    if (!(yield* this.useBus("mem-read"))) return false; // Error reading memory
    yield* this.getMBR(sourceRegister);
    SP = SP.add(1);
    yield* this.updateWordRegister("SP", SP);

    return true;
  }

  /**
   * Sets the flag indicating we're executing INT 7 routine
   */
  setExecutingINT7(value: boolean): void {
    this.#isExecutingINT7 = value;
  }

  /**
   * Gets the flag indicating if we're executing INT 7 routine
   */
  isExecutingINT7(): boolean {
    return this.#isExecutingINT7;
  }

  /**
   * Gets the flag indicating if we're in a stack operation (PUSH/POP)
   */
  isStackOperation(): boolean {
    return this.#isStackOperation;
  }
}

export type {
  ByteRegister,
  Flag,
  InstructionMetadata,
  MARRegister,
  PartialFlags,
  PhysicalRegister,
  Register,
  RegistersMap,
  SystemRoutineMetadata,
  WordRegister,
} from "./types";
export { parseRegister } from "./utils";
