import { Byte } from "@vonsim/common/byte";
import { describe, expect, it } from "vitest";

import { handshakeStatus } from "./status";

const state = (value: number) => Byte.fromUnsigned(value, 8);

describe("handshakeStatus", () => {
  it("con busy en 1 hay que esperar, aunque las interrupciones estén habilitadas", () => {
    expect(handshakeStatus(state(0b0000_0001), true)).toBe("busy");
    expect(handshakeStatus(state(0b1000_0001), true)).toBe("busy");
  });

  it("con lugar y el bit 7 en 1 avisa por IRQ2, solo si está el PIC", () => {
    expect(handshakeStatus(state(0b1000_0000), true)).toBe("interrupt");
    expect(handshakeStatus(state(0b1000_0000), false)).toBe("ready");
  });

  it("con lugar y sin interrupciones está libre", () => {
    expect(handshakeStatus(state(0), true)).toBe("ready");
  });
});
