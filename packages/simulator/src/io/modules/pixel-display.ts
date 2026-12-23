import type { IOAddressLike } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import type { JsonValue } from "type-fest";

import type { ComponentInit } from "../../component";
import type { EventGenerator } from "../../events";
import { IOModule } from "../module";

export type PixelRow = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type PixelDisplayRegister = `ROW${PixelRow}` | "COLOR";

export type PixelDisplayOperation =
  | { type: "pixelDisplay:read"; register: PixelDisplayRegister }
  | { type: "pixelDisplay:read.ok"; register: PixelDisplayRegister; value: Byte<8> }
  | { type: "pixelDisplay:write"; register: PixelDisplayRegister; value: Byte<8> }
  | { type: "pixelDisplay:update"; register: PixelDisplayRegister; value: Byte<8> };

/** Rojo: con el color inicial ya se ve lo que se dibuja, sin configurar nada. */
const DEFAULT_COLOR = Byte.fromUnsigned(1, 8);

/**
 * Pantalla de 8×8 píxeles conectada directamente al bus de E/S, sin PIO ni
 * configuración previa.
 *
 * Direcciones reservadas:
 * - 70h a 77h: ROW0 a ROW7, una por fila (de arriba hacia abajo). Cada bit es
 *   un píxel: el bit 7 es el de la izquierda (1 = prendido).
 * - 78h: COLOR, el color con el que se pintan las filas que se escriban
 *   después. Bit 0 = rojo, bit 1 = verde, bit 2 = azul; los demás no se usan.
 *
 * Cada fila recuerda el color que había cuando se escribió, así que un dibujo
 * puede tener filas de distintos colores.
 *
 * ---
 * This class is: MUTABLE
 */
export class PixelDisplay extends IOModule<PixelDisplayRegister> {
  static readonly FIRST_ADDRESS = 0x70;
  static readonly COLOR_ADDRESS = 0x78;
  #rows: Byte<8>[];
  #rowColors: Byte<8>[];
  #color: Byte<8>;

  constructor(options: ComponentInit) {
    super(options);
    const previous = options.data === "unchanged" ? options.previous.io.pixelDisplay : null;
    this.#rows = previous ? [...previous.#rows] : Array.from({ length: 8 }, () => Byte.zero(8));
    this.#rowColors = previous
      ? [...previous.#rowColors]
      : Array.from({ length: 8 }, () => DEFAULT_COLOR);
    this.#color = previous ? previous.#color : DEFAULT_COLOR;
  }

  chipSelect(address: IOAddressLike): PixelDisplayRegister | null {
    const offset = Number(address) - PixelDisplay.FIRST_ADDRESS;
    if (offset >= 0 && offset < 8) return `ROW${offset as PixelRow}`;
    return Number(address) === PixelDisplay.COLOR_ADDRESS ? "COLOR" : null;
  }

  *read(register: PixelDisplayRegister): EventGenerator<Byte<8>> {
    yield { type: "pixelDisplay:read", register };
    const value = register === "COLOR" ? this.#color : this.#rows[rowIndex(register)];
    yield { type: "pixelDisplay:read.ok", register, value };
    return value;
  }

  *write(register: PixelDisplayRegister, value: Byte<8>): EventGenerator {
    yield { type: "pixelDisplay:write", register, value };
    if (register === "COLOR") {
      this.#color = value;
    } else {
      const row = rowIndex(register);
      this.#rows[row] = value;
      this.#rowColors[row] = this.#color;
    }
    yield { type: "pixelDisplay:update", register, value };
  }

  toJSON() {
    return {
      rows: this.#rows.map(row => row.toJSON()),
      rowColors: this.#rowColors.map(color => color.toJSON()),
      color: this.#color.toJSON(),
    } satisfies JsonValue;
  }
}

function rowIndex(register: `ROW${PixelRow}`): PixelRow {
  return Number(register.slice(3)) as PixelRow;
}
