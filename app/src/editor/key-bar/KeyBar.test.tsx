import "@testing-library/jest-dom";

import { act, fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "jotai";
import { afterEach, describe, expect, it, vi } from "vitest";

import { store } from "@/lib/jotai";

import { KeyBar } from "./KeyBar";
import { editorCursorAtom } from "./state";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");

const renderBar = () =>
  render(
    <Provider store={store}>
      <KeyBar />
    </Provider>,
  );
const setCursor = (before: string, editing = true) =>
  act(() => store.set(editorCursorAtom, { editing, source: `x DB 3\n${before}`, before }));

describe("KeyBar", () => {
  afterEach(() => setCursor("", false));

  it("solo aparece mientras se escribe", () => {
    renderBar();
    expect(screen.queryByTestId("key-bar")).toBeNull();
    setCursor("");
    expect(screen.getByTestId("key-bar")).toBeInTheDocument();
  });

  it("cambia las sugerencias según dónde está el cursor", () => {
    renderBar();
    setCursor("");
    expect(screen.getByRole("button", { name: "MOV" })).toBeInTheDocument();
    setCursor("MOV AL, ");
    expect(screen.queryByRole("button", { name: "MOV" })).toBeNull();
    expect(screen.getByRole("button", { name: "x" })).toBeInTheDocument();
  });

  it("no le saca el foco al editor, para que no se cierre el teclado", () => {
    renderBar();
    setCursor("");
    // fireEvent devuelve false si se canceló el comportamiento por defecto
    expect(fireEvent.mouseDown(screen.getByRole("button", { name: "MOV" }))).toBe(false);
  });
});
