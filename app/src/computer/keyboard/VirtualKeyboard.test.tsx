import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { VirtualKeyboard } from "./VirtualKeyboard";

vi.mock("@/lib/settings", () => ({ useLanguage: () => "es" }));

function setup(size?: "device" | "popup" | "compact") {
  const onChar = vi.fn();
  const { container } = render(<VirtualKeyboard size={size} onChar={onChar} />);
  const press = (key: string) => {
    const button = container.querySelector(`[data-skbtn="${key}"]`);
    if (!button) throw new Error(`No está la tecla ${key}`);
    fireEvent.pointerDown(button);
  };
  return { onChar, press, container };
}

describe("VirtualKeyboard", () => {
  it("avisa el carácter elegido", () => {
    const { onChar, press } = setup();
    press("a");
    expect(onChar).toHaveBeenLastCalledWith("a");
  });

  it("combina la tilde con la vocal siguiente", () => {
    const { onChar, press } = setup();
    press("\u0301");
    expect(onChar).not.toHaveBeenCalled();
    press("é");
    expect(onChar).toHaveBeenCalledWith("é");
  });

  it("vuelve a minúsculas después de una mayúscula", () => {
    const { onChar, press } = setup();
    press("{shiftleft}");
    press("A");
    press("a");
    expect(onChar.mock.calls).toEqual([["A"], ["a"]]);
  });

  it("en pantallas angostas usa filas de hasta 10 teclas", () => {
    const { container } = setup("compact");
    for (const row of container.querySelectorAll(".hg-row")) {
      expect(row.querySelectorAll(".hg-button").length).toBeLessThanOrEqual(10);
    }
  });
});
