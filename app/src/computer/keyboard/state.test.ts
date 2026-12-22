import { describe, expect, it } from "vitest";

import { charFromPhysicalKey, keyCode, keyName } from "./state";

const press = (key: string, modifiers: { ctrl?: boolean; alt?: boolean; altGr?: boolean } = {}) =>
  charFromPhysicalKey({
    key,
    ctrlKey: modifiers.ctrl ?? false,
    altKey: modifiers.alt ?? false,
    metaKey: false,
    getModifierState: name => name === "AltGraph" && (modifiers.altGr ?? false),
  });

describe("teclado físico durante INT 6", () => {
  it("entrega las teclas que se pueden escribir", () => {
    expect(press("a")).toBe("a");
    expect(press("Ñ")).toBe("Ñ");
    expect(press(" ")).toBe(" ");
    expect(press("Enter")).toBe("\n");
    expect(press("Backspace")).toBe("\b");
  });

  it("deja pasar los atajos y las teclas de función", () => {
    expect(press("F4")).toBeNull();
    expect(press("ArrowLeft")).toBeNull();
    expect(press("Tab")).toBeNull();
    expect(press("c", { ctrl: true })).toBeNull();
  });

  it("acepta los símbolos escritos con AltGr", () => {
    expect(press("@", { ctrl: true, alt: true, altGr: true })).toBe("@");
  });

  it("ignora los caracteres que no entran en 8 bits", () => {
    expect(press("€")).toBeNull();
  });
});

describe("tecla elegida", () => {
  it("muestra su código ASCII", () => {
    expect(keyCode("a")).toBe("61h");
    expect(keyCode("\n")).toBe("0Ah");
  });

  it("nombra los caracteres que no se ven", () => {
    expect(keyName(" ")).toBe("␣");
    expect(keyName("\n")).toBe("Intro");
    expect(keyName("a")).toBe("a");
  });
});
