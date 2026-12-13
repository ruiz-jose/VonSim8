import type { IOAddressLike } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import type { JsonObject } from "type-fest";

import type { ComponentInit } from "../../component";
import type { EventGenerator } from "../../events";
import { IOModule } from "../module";

export type DMARegister = "ORIG" | "DEST" | "CONT" | "CTRL";

export type DMAOperation =
  // La CPU programa el DMA con IN/OUT, como cualquier módulo de E/S
  | { type: "dma:read"; register: DMARegister }
  | { type: "dma:read.ok"; value: Byte<8> }
  | { type: "dma:write"; register: DMARegister; value: Byte<8> }
  | { type: "dma:write.ok" }
  | { type: "dma:register.update"; register: DMARegister; value: Byte<8> }
  // El DMA pide el bus (HOLD) y la CPU se lo cede (HLDA)
  | { type: "dma:hold.on" }
  | { type: "dma:hlda.on" }
  // Con el bus en su poder, el DMA lee un byte de memoria y lo escribe en otra dirección
  | { type: "dma:mem.read"; address: number }
  | { type: "dma:mem.read.ok"; address: number; value: Byte<8> }
  | { type: "dma:mem.write"; address: number; value: Byte<8> }
  | { type: "dma:mem.write.ok"; address: number; value: Byte<8> }
  // Después de cada byte: ORIG + 1, DEST + 1, CONT − 1
  | { type: "dma:advance"; ORIG: Byte<8>; DEST: Byte<8>; CONT: Byte<8> }
  // HOLD y HLDA se apagan: el bus vuelve a la CPU
  | { type: "dma:release" }
  // Se copiaron todos los bytes: el DMA avisa por la línea IRQ3 del PIC
  | { type: "dma:done" };

/** Línea del PIC por la que el DMA avisa que terminó. */
export const DMA_IRQ_LINE = 3;

/**
 * DMA (acceso directo a memoria) de 8 bits, reducido al mínimo para mostrar
 * la idea: copia un bloque de bytes de una zona de la memoria a otra sin que
 * la CPU ejecute una instrucción por cada byte.
 *
 * Direcciones reservadas:
 * - 60h: ORIG, dirección de origen (se incrementa después de cada byte)
 * - 61h: DEST, dirección de destino (se incrementa después de cada byte)
 * - 62h: CONT, cantidad de bytes que faltan copiar (se decrementa)
 * - 63h: CTRL, control:
 *   - bit 0 = arrancar: con 1 empieza la copia; vuelve a 0 cuando termina.
 *   - bit 1 = modo: 0 = robo de ciclo (un byte al final de cada instrucción),
 *     1 = ráfaga (todos los bytes juntos).
 *
 * Al final de cada instrucción, si el DMA está copiando, pide el bus a la
 * CPU (HOLD). La CPU se lo cede (HLDA) y espera mientras el DMA usa el bus.
 * Cuando CONT llega a 0, pide una interrupción por la línea IRQ3 del PIC.
 *
 * ---
 * This class is: MUTABLE
 */
export class DMA extends IOModule<DMARegister> {
  static readonly ADDRESS = 0x60;

  #ORIG: Byte<8>;
  #DEST: Byte<8>;
  #CONT: Byte<8>;
  #CTRL: Byte<8>;
  /** Último byte que pasó por el DMA (lo leyó de memoria y lo va a escribir). */
  #DATA: Byte<8>;

  constructor(options: ComponentInit) {
    super(options);
    this.#ORIG = Byte.zero(8);
    this.#DEST = Byte.zero(8);
    this.#CONT = Byte.zero(8);
    this.#CTRL = Byte.zero(8);
    this.#DATA = Byte.zero(8);
  }

  chipSelect(address: IOAddressLike): DMARegister | null {
    const offset = Number(address) - DMA.ADDRESS;
    if (offset === 0) return "ORIG";
    if (offset === 1) return "DEST";
    if (offset === 2) return "CONT";
    if (offset === 3) return "CTRL";
    return null;
  }

  #get(register: DMARegister): Byte<8> {
    if (register === "ORIG") return this.#ORIG;
    if (register === "DEST") return this.#DEST;
    if (register === "CONT") return this.#CONT;
    return this.#CTRL;
  }

  #set(register: DMARegister, value: Byte<8>) {
    if (register === "ORIG") this.#ORIG = value;
    else if (register === "DEST") this.#DEST = value;
    else if (register === "CONT") this.#CONT = value;
    else this.#CTRL = value;
  }

  *read(register: DMARegister): EventGenerator<Byte<8>> {
    yield { type: "dma:read", register };
    const value = this.#get(register);
    yield { type: "dma:read.ok", value };
    return value;
  }

  *write(register: DMARegister, value: Byte<8>): EventGenerator {
    yield { type: "dma:write", register, value };
    this.#set(register, value);
    yield { type: "dma:register.update", register, value };
    yield { type: "dma:write.ok" };

    // Arrancar sin nada que copiar: termina enseguida
    if (register === "CTRL" && this.isRunning() && this.#CONT.isZero()) {
      yield* this.#finish();
    }
  }

  /** ¿Está copiando (CTRL bit 0 = 1)? */
  isRunning(): boolean {
    return this.#CTRL.bit(0);
  }

  /**
   * ¿Necesita el bus? La CPU lo pregunta al final de cada instrucción.
   *
   * ---
   * Called by the CPU.
   */
  wantsBus(): boolean {
    return this.isRunning() && !this.#CONT.isZero();
  }

  /**
   * Pide el bus (HOLD), la CPU se lo cede (HLDA) y copia un byte (robo de
   * ciclo) o todos los que faltan (ráfaga). Después devuelve el bus.
   *
   * ---
   * Called by the CPU, at the end of an instruction.
   */
  *useBus(): EventGenerator {
    yield { type: "dma:hold.on" };
    yield { type: "dma:hlda.on" };

    const burst = this.#CTRL.bit(1);
    do {
      yield* this.#transferByte();
    } while (burst && !this.#CONT.isZero());

    yield { type: "dma:release" };

    if (this.#CONT.isZero()) yield* this.#finish();
  }

  *#transferByte(): EventGenerator {
    const memory = this.computer.memory;

    const from = this.#ORIG.unsigned;
    yield { type: "dma:mem.read", address: from };
    this.#DATA = memory.peek(from);
    yield { type: "dma:mem.read.ok", address: from, value: this.#DATA };

    const to = this.#DEST.unsigned;
    yield { type: "dma:mem.write", address: to, value: this.#DATA };
    memory.poke(to, this.#DATA);
    yield { type: "dma:mem.write.ok", address: to, value: this.#DATA };

    // Las direcciones dan la vuelta de FFh a 00h, como la memoria
    this.#ORIG = Byte.fromUnsigned((from + 1) & 0xff, 8);
    this.#DEST = Byte.fromUnsigned((to + 1) & 0xff, 8);
    this.#CONT = Byte.fromUnsigned(this.#CONT.unsigned - 1, 8);
    yield { type: "dma:advance", ORIG: this.#ORIG, DEST: this.#DEST, CONT: this.#CONT };
  }

  *#finish(): EventGenerator {
    this.#CTRL = this.#CTRL.withBit(0, false);
    yield { type: "dma:register.update", register: "CTRL", value: this.#CTRL };
    yield { type: "dma:done" };
    if (this.computer.io.pic) yield* this.computer.io.pic.interrupt(DMA_IRQ_LINE);
  }

  toJSON() {
    return {
      ORIG: this.#ORIG.toJSON(),
      DEST: this.#DEST.toJSON(),
      CONT: this.#CONT.toJSON(),
      CTRL: this.#CTRL.toJSON(),
      DATA: this.#DATA.toJSON(),
    } satisfies JsonObject;
  }
}
