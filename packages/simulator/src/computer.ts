import type { Program } from "@vonsim/assembler";
import type { JsonObject } from "type-fest";

import { CPU } from "./cpu";
import { IOInterface } from "./io";
import { Memory } from "./memory";

export type ComputerOptions = {
  program: Program;
  devices: DevicesConfiguration;
  hasORG?: boolean; // Add this property
  hasORG20hAtStart?: boolean; // Add this property for specific ORG 20h detection
  hasINTOrInterruptDevices?: boolean; // Add this property for interrupt vector detection
  mayUsePIC?: boolean; // Add this property for PIC access detection
} & ({ data: "clean" | "randomize" } | { data: "unchanged"; previous: Computer });

export type DevicesConfiguration = {
  keyboard: boolean;
  screen: boolean;
  pic: boolean; // includes clock, f10 and timer
  pio: null | "switches-and-leds" | "printer";
  handshake: null | "printer";
  /** Semáforo en el puerto 50h */
  trafficLight?: boolean;
  /** Display de 7 segmentos en el puerto 51h */
  sevenSegment?: boolean;
  /** Pantalla de 8×8 píxeles en los puertos 70h–78h */
  pixelDisplay?: boolean;
  /** DMA (acceso directo a memoria) en los puertos 60h–63h */
  dma?: boolean;
};

/**
 * The computer is the main class of the simulator.
 * It behaves like a real computer, with a CPU, memory and I/O.
 *
 * It can be initialized with a program and one of multiple devices configurations,
 * represented as a IOInterface. Those cannot be changed after initialization. Those are:
 * - `no-devices`: {@link NoDevices}
 * - `keyboard`: {@link PIOKeyboard}
 * - `screen`: {@link Screen}
 * - `pio-switches-and-leds`: {@link PIOSwitchesAndLeds}
 * - `pio-printer`: {@link PIOPrinter}
 * - `handshake`: {@link Handshake}
 *
 * All the devices are exposed as properties of the computer so other devices can interact with them.
 *
 * ---
 * This class is: MUTABLE
 */
export class Computer {
  readonly cpu: CPU;
  readonly memory: Memory;
  readonly io: IOInterface;

  constructor(options: ComputerOptions) {
    const init = { computer: this, ...options } as const;
    this.cpu = new CPU(init);
    this.memory = new Memory(init);
    this.io = new IOInterface(init);
  }

  toJSON() {
    return {
      cpu: this.cpu.toJSON(),
      memory: this.memory.toJSON(),
      io: this.io.toJSON(),
    } satisfies JsonObject;
  }
}
