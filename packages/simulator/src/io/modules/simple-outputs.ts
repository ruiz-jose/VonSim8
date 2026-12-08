import type { IOAddressLike } from "@vonsim/common/address";
import { Byte } from "@vonsim/common/byte";
import type { JsonValue } from "type-fest";

import type { ComponentInit } from "../../component";
import type { EventGenerator } from "../../events";
import { IOModule } from "../module";

/** Las salidas simples tienen un único registro: el puerto. */
export type SimpleOutputRegister = "PORT";

export type TrafficLightOperation =
  | { type: "trafficLight:read" }
  | { type: "trafficLight:read.ok"; value: Byte<8> }
  | { type: "trafficLight:write"; value: Byte<8> }
  | { type: "trafficLight:update"; value: Byte<8> };

export type SevenSegmentOperation =
  | { type: "sevenSegment:read" }
  | { type: "sevenSegment:read.ok"; value: Byte<8> }
  | { type: "sevenSegment:write"; value: Byte<8> }
  | { type: "sevenSegment:update"; value: Byte<8> };

/**
 * Semáforo conectado directamente al bus de E/S, sin PIO ni configuración:
 * lo que se escribe con OUT se ve al instante.
 *
 * Dirección reservada:
 * - 50h: PORT
 *
 * Bits del puerto: 0 = rojo, 1 = amarillo, 2 = verde (1 = encendida).
 * Los demás bits no se usan.
 *
 * ---
 * This class is: MUTABLE
 */
export class TrafficLight extends IOModule<SimpleOutputRegister> {
  static readonly ADDRESS = 0x50;
  #value: Byte<8>;

  constructor(options: ComponentInit) {
    super(options);
    const previous = options.data === "unchanged" ? options.previous.io.trafficLight : null;
    this.#value = previous ? previous.#value : Byte.zero(8);
  }

  get value() {
    return this.#value;
  }

  chipSelect(address: IOAddressLike): SimpleOutputRegister | null {
    return Number(address) === TrafficLight.ADDRESS ? "PORT" : null;
  }

  *read(): EventGenerator<Byte<8>> {
    yield { type: "trafficLight:read" };
    yield { type: "trafficLight:read.ok", value: this.#value };
    return this.#value;
  }

  *write(_register: SimpleOutputRegister, value: Byte<8>): EventGenerator {
    yield { type: "trafficLight:write", value };
    this.#value = value;
    yield { type: "trafficLight:update", value };
  }

  toJSON() {
    return this.#value.toJSON() satisfies JsonValue;
  }
}

/**
 * Display de 7 segmentos conectado directamente al bus de E/S.
 *
 * Dirección reservada:
 * - 51h: PORT
 *
 * Cada bit enciende un segmento: bit 0 = a, 1 = b, 2 = c, 3 = d, 4 = e,
 * 5 = f, 6 = g y 7 = punto decimal.
 *
 * ---
 * This class is: MUTABLE
 */
export class SevenSegment extends IOModule<SimpleOutputRegister> {
  static readonly ADDRESS = 0x51;
  #value: Byte<8>;

  constructor(options: ComponentInit) {
    super(options);
    const previous = options.data === "unchanged" ? options.previous.io.sevenSegment : null;
    this.#value = previous ? previous.#value : Byte.zero(8);
  }

  get value() {
    return this.#value;
  }

  chipSelect(address: IOAddressLike): SimpleOutputRegister | null {
    return Number(address) === SevenSegment.ADDRESS ? "PORT" : null;
  }

  *read(): EventGenerator<Byte<8>> {
    yield { type: "sevenSegment:read" };
    yield { type: "sevenSegment:read.ok", value: this.#value };
    return this.#value;
  }

  *write(_register: SimpleOutputRegister, value: Byte<8>): EventGenerator {
    yield { type: "sevenSegment:write", value };
    this.#value = value;
    yield { type: "sevenSegment:update", value };
  }

  toJSON() {
    return this.#value.toJSON() satisfies JsonValue;
  }
}
