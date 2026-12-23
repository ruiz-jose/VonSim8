import type { SimulatorError } from "./error";
import type { DMARegister } from "./io/modules/dma";
import type { HandshakeRegister } from "./io/modules/handshake";
import type { PICRegister } from "./io/modules/pic";
import type { PIORegister } from "./io/modules/pio";
import type { PixelDisplayRegister } from "./io/modules/pixel-display";
import type { SimpleOutputRegister } from "./io/modules/simple-outputs";
import type { TimerRegister } from "./io/modules/timer";

export type IORegister =
  | { chip: "pic"; register: PICRegister }
  | { chip: "timer"; register: TimerRegister }
  | { chip: "pio"; register: PIORegister }
  | { chip: "handshake"; register: HandshakeRegister }
  | { chip: "trafficLight"; register: SimpleOutputRegister }
  | { chip: "sevenSegment"; register: SimpleOutputRegister }
  | { chip: "screen"; register: SimpleOutputRegister }
  | { chip: "keyboard"; register: SimpleOutputRegister }
  | { chip: "pixelDisplay"; register: PixelDisplayRegister }
  | { chip: "dma"; register: DMARegister };

/**
 * Bus events, emitted by the any component that uses the bus.
 */
export type BusEvent =
  | { type: "bus:io.selected"; chip: IORegister["chip"] }
  | {
      type: "bus:io.error";
      error: SimulatorError<"io-memory-not-connected"> | SimulatorError<"device-not-connected">;
    }
  | { type: "bus:reset" };
