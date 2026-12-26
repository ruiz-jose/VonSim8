import "@testing-library/jest-dom";

import { act, render, screen } from "@testing-library/react";
import { Byte } from "@vonsim/common/byte";
import { Provider } from "jotai";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { withDevices } from "@/computer/device-settings";
import { Leds } from "@/computer/leds/Leds";
import { ledsAtom } from "@/computer/leds/state";
import { switchesAtom } from "@/computer/switches/state";
import { Switches } from "@/computer/switches/Switches";
import { store } from "@/lib/jotai";
import { settingsAtom } from "@/lib/settings";

import { PIO } from "./PIO";
import { CAAtom, CBAtom, PAAtom, PBAtom } from "./state";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");

const byte = (value: number) => Byte.fromUnsigned(value, 8);

describe("PIO, llaves y luces", () => {
  beforeEach(() => {
    store.set(settingsAtom, prev => ({
      ...withDevices(prev, { pinnedDevices: ["switchesAndLeds"] }),
      language: "es" as const,
    }));
    for (const atom of [PAAtom, PBAtom, CAAtom, CBAtom, switchesAtom, ledsAtom]) {
      store.set(atom, byte(0));
    }
    render(
      <Provider store={store}>
        <PIO />
        <Switches />
        <Leds />
      </Provider>,
    );
  });

  it("muestra los bits de PA y hacia dónde va cada uno según CA", () => {
    act(() => {
      store.set(PAAtom, byte(0x80));
      store.set(CAAtom, byte(0xf0));
    });
    expect(screen.getByTestId("pio-PA-7")).toHaveTextContent("1");
    expect(screen.getByTestId("pio-PA-0")).toHaveTextContent("0");
    expect(screen.getByTestId("pio-CA-7")).toHaveAttribute("data-direction", "input");
    expect(screen.getByTestId("pio-CA-0")).toHaveAttribute("data-direction", "output");
    expect(screen.getByTestId("pio-status-A")).toHaveTextContent("Entran 4 de las 8 llaves");
  });

  it("explica por qué no llegan las llaves o no se prenden las luces", () => {
    act(() => store.set(CBAtom, byte(0xff)));
    expect(screen.getByTestId("pio-status-A")).toHaveTextContent("Las llaves no entran: CA en 0");
    expect(screen.getByTestId("pio-status-B")).toHaveTextContent("No sale nada: CB en FFh");
  });

  it("las llaves y las luces muestran cada bit y el valor completo", () => {
    act(() => {
      store.set(switchesAtom, byte(0x0f));
      store.set(ledsAtom, byte(0xaa));
    });
    expect(screen.getByRole("switch", { name: "Llave 0" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Llave 7" })).not.toBeChecked();
    expect(screen.getByTestId("switches")).toHaveTextContent("0Fh = 15");
    expect(screen.getByTestId("led-7")).toHaveAttribute("data-on", "true");
    expect(screen.getByTestId("led-0")).toHaveAttribute("data-on", "false");
    expect(screen.getByTestId("leds")).toHaveTextContent("AAh = 170");
  });
});
