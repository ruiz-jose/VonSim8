import { describe, expect, it } from "vitest";

import { timerProgress } from "./progress";

describe("timerProgress", () => {
  it("pide programar COMP mientras está en 0", () => {
    expect(timerProgress(0, 0, false).status).toBe("idle");
    expect(timerProgress(4, 0, false).status).toBe("idle");
  });

  it("cuenta los tics que faltan", () => {
    expect(timerProgress(3, 10, false)).toEqual({ status: "counting", remaining: 7 });
  });

  it("avisa solo si el Timer pidió la interrupción", () => {
    expect(timerProgress(10, 10, true).status).toBe("request");
    expect(timerProgress(0, 0, true).status).toBe("request");
    // Un OUT que iguala los registros no interrumpe
    expect(timerProgress(10, 10, false).status).toBe("equal");
  });

  it("si la rutina reinicia CONT, vuelve a contar", () => {
    expect(timerProgress(0, 10, true)).toEqual({ status: "counting", remaining: 10 });
  });

  it("si CONT pasó COMP, da la vuelta en FFh", () => {
    expect(timerProgress(12, 10, false)).toEqual({ status: "passed", remaining: 254 });
  });
});
