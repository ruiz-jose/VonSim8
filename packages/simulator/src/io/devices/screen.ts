import type { IOAddressLike } from "@vonsim/common/address";
import { decimalToChar } from "@vonsim/common/ascii";
import { Byte } from "@vonsim/common/byte";
import type { JsonValue } from "type-fest";

import type { ComponentInit } from "../../component";
import type { EventGenerator } from "../../events";
import { IOModule } from "../module";
import type { SimpleOutputRegister } from "../modules/simple-outputs";

export type ScreenEvent =
  | { type: "screen:read" }
  | { type: "screen:read.ok"; value: Byte<8> }
  | { type: "screen:write"; value: Byte<8> }
  | { type: "screen:update"; value: Byte<8> }
  | { type: "screen:send-char"; char: Byte<8>; output: string };

/**
 * Pantalla de texto. Es un módulo de E/S conectado directamente al bus: la CPU
 * le envía los caracteres de a uno con OUT, y ella los guarda en su propia
 * memoria de video y los dibuja. `INT 7` hace justamente eso con un texto.
 *
 * Dirección reservada:
 * - 52h: PORT, código ASCII del carácter
 *
 * ---
 * This class is: MUTABLE
 */
export class Screen extends IOModule<SimpleOutputRegister> {
  static readonly ADDRESS = 0x52;
  /** Último valor escrito en el puerto */
  #port: Byte<8>;
  /** Memoria de video: el texto que se está mostrando */
  #output: string;

  constructor(options: ComponentInit) {
    super(options);
    const previous = options.data === "unchanged" ? options.previous.io.screen : null;
    this.#port = previous ? previous.#port : Byte.zero(8);
    this.#output = previous ? previous.#output : "";
  }

  chipSelect(address: IOAddressLike): SimpleOutputRegister | null {
    return Number(address) === Screen.ADDRESS ? "PORT" : null;
  }

  *read(): EventGenerator<Byte<8>> {
    yield { type: "screen:read" };
    yield { type: "screen:read.ok", value: this.#port };
    return this.#port;
  }

  *write(_register: SimpleOutputRegister, value: Byte<8>): EventGenerator {
    yield { type: "screen:write", value };
    this.#port = value;
    yield { type: "screen:update", value };
    yield* this.#sendChar(value);
  }

  /**
   * Clears the screen.
   *
   * ---
   * Called by the outside.
   */
  clear(): EventGenerator {
    // Sends a form feed character, clearing the screen
    return this.#sendChar(Byte.fromUnsigned(12, 8));
  }

  /** Guarda un carácter en la memoria de video (o ejecuta uno de control). */
  *#sendChar(char: Byte<8>): EventGenerator {
    switch (char.unsigned) {
      case 8: // Backspace
        this.#output = this.#output.slice(0, -1);
        break;

      case 10: // Line feed
        this.#output += "\n";
        break;

      case 12: // Form feed
        this.#output = "";
        break;

      default:
        this.#output += decimalToChar(char.unsigned);
        break;
    }

    yield { type: "screen:send-char", char, output: this.#output };
  }

  toJSON() {
    return { port: this.#port.toJSON(), output: this.#output } satisfies JsonValue;
  }
}
