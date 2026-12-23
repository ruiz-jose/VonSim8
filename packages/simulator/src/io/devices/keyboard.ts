import type { IOAddressLike } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import type { JsonValue } from "type-fest";

import type { ComponentInit } from "../../component";
import type { EventGenerator } from "../../events";
import { IOModule } from "../module";
import type { SimpleOutputRegister } from "../modules/simple-outputs";

export type KeyboardEvent =
  | { type: "keyboard:read" }
  | { type: "keyboard:listen-key" }
  | { type: "keyboard:read.ok"; value: Byte<8> }
  | { type: "keyboard:write"; value: Byte<8> }
  | { type: "keyboard:write.ok" };

/**
 * Teclado. Es un módulo de E/S conectado directamente al bus: guarda en su
 * puerto el código ASCII de la tecla apretada y la CPU lo toma con IN. `INT 6`
 * hace justamente eso y después guarda la tecla en la memoria.
 *
 * Si todavía no hay una tecla nueva, la lectura espera a que se apriete una.
 * Cada tecla se entrega una sola vez, aunque el puerto conserve su valor.
 *
 * Dirección reservada:
 * - 53h: PORT, código ASCII de la tecla (solo lectura)
 *
 * ---
 * This class is: MUTABLE
 */
export class Keyboard extends IOModule<SimpleOutputRegister> {
  static readonly ADDRESS = 0x53;
  /** Código ASCII de la última tecla */
  #port: Byte<8>;
  /** Hay una tecla que la CPU todavía no leyó */
  #pending = false;

  constructor(options: ComponentInit) {
    super(options);
    const previous = options.data === "unchanged" ? options.previous.io.keyboard : null;
    this.#port = previous ? previous.#port : Byte.zero(8);
  }

  chipSelect(address: IOAddressLike): SimpleOutputRegister | null {
    return Number(address) === Keyboard.ADDRESS ? "PORT" : null;
  }

  *read(): EventGenerator<Byte<8>> {
    yield { type: "keyboard:read" };
    // Mientras se atiende este evento, el exterior llama a `press`
    if (!this.#pending) yield { type: "keyboard:listen-key" };
    this.#pending = false;
    const value = this.#port;
    yield { type: "keyboard:read.ok", value };
    return value;
  }

  /** El teclado es solo de entrada: lo que se escribe en su puerto se ignora. */
  *write(_register: SimpleOutputRegister, value: Byte<8>): EventGenerator {
    yield { type: "keyboard:write", value };
    yield { type: "keyboard:write.ok" };
  }

  /**
   * Se apretó una tecla: queda en el puerto hasta que la CPU la lea.
   *
   * ---
   * Called by the outside.
   */
  press(char: Byte<8>): void {
    this.#port = char;
    this.#pending = true;
  }

  toJSON() {
    return this.#port.toJSON() satisfies JsonValue;
  }
}
