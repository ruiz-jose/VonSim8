import "@testing-library/jest-dom";

import { act, render, screen } from "@testing-library/react";
import { Byte } from "@vonsim/common/byte";
import { Provider } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { withDevices } from "@/computer/device-settings";
import { store } from "@/lib/jotai";
import { settingsAtom } from "@/lib/settings";

import { Printer } from "./Printer";
import { bufferAtom, paperAtom } from "./state";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");

const chars = (text: string) => [...text].map(c => Byte.fromUnsigned(c.charCodeAt(0), 8));

describe("Printer", () => {
  beforeEach(() => {
    store.set(settingsAtom, prev => ({
      ...withDevices(prev, { pinnedDevices: ["printer"] }),
      language: "es" as const,
    }));
    store.set(bufferAtom, []);
    store.set(paperAtom, "");
    render(
      <Provider store={store}>
        <Printer />
      </Provider>,
    );
  });

  it("sin caracteres pendientes, espera", () => {
    expect(screen.getByTestId("printer-status")).toHaveTextContent("Espera un carácter");
  });

  it("muestra lo impreso, el buffer con su código y qué carácter imprime", () => {
    act(() => {
      store.set(paperAtom, "H");
      store.set(bufferAtom, chars("ola"));
    });
    expect(screen.getByTestId("printer-status")).toHaveTextContent("Imprime «o»");
    expect(screen.getByTestId("printer-buffer")).toHaveTextContent("o6Fhl6Cha61h");
    expect(screen.getByTestId("printer-paper")).toHaveTextContent("H");
  });

  it("con los cinco lugares ocupados avisa que está lleno", () => {
    act(() => store.set(bufferAtom, chars("mundo")));
    expect(screen.getByTestId("printer-status")).toHaveTextContent("Buffer lleno");
  });
});
