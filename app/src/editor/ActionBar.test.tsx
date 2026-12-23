import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

vi.unmock("jotai");
vi.mock("./examples/ExamplesPopover", () => ({ ExamplesPopover: () => null }));
vi.mock("@/missions/MissionsPanel", () => ({ MissionsButton: () => null }));
vi.mock("@/share/ShareButton", () => ({ ShareButton: () => null }));

const PROGRAM = "MOV AL, 5\nHLT";
const write = vi.fn();
const handle = {
  name: "suma.asm",
  requestPermission: async () => "granted",
  getFile: async () => ({ text: async () => PROGRAM }),
  createWritable: async () => ({ write, close: async () => undefined }),
};
const open = vi.fn(async () => [handle]);
const saveAs = vi.fn(async () => handle);
const dispatch = vi.fn();

beforeEach(async () => {
  vi.resetModules();
  vi.clearAllMocks();
  Object.assign(window, {
    showOpenFilePicker: open,
    showSaveFilePicker: saveAs,
    codemirror: { state: { doc: { length: 3, toString: () => "HLT" } }, dispatch },
  });
  const { ActionBar } = await import("./ActionBar");
  render(<ActionBar />);
});

afterEach(() => {
  Object.assign(window, { codemirror: undefined });
});

const press = async (key: string, init: KeyboardEventInit = {}) => {
  let notPrevented = true;
  await act(async () => {
    notPrevented = fireEvent.keyDown(document.body, { key, ctrlKey: true, ...init });
  });
  return !notPrevented;
};

it("Ctrl+O abre un archivo en el editor", async () => {
  expect(await press("o")).toBe(true);
  expect(open).toHaveBeenCalledOnce();
  expect(dispatch).toHaveBeenCalledWith({ changes: { from: 0, to: 3, insert: PROGRAM } });
});

it("Ctrl+S sin archivo abierto pregunta dónde guardar", async () => {
  expect(await press("s")).toBe(true);
  expect(saveAs).toHaveBeenCalledOnce();
  expect(write).toHaveBeenCalledWith("HLT");
});

it("Ctrl+S con un archivo abierto lo guarda sin volver a preguntar", async () => {
  await press("o");
  await press("s");
  expect(saveAs).not.toHaveBeenCalled();
  expect(write).toHaveBeenCalledWith("HLT");
});

it("Ctrl+Shift+S siempre pregunta, y sin Ctrl no hace nada", async () => {
  await press("o");
  await press("S", { shiftKey: true });
  expect(saveAs).toHaveBeenCalledOnce();
  expect(await press("s", { ctrlKey: false })).toBe(false);
  expect(saveAs).toHaveBeenCalledOnce();
});
