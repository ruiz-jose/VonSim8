import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { missions } from "./missions";
import { leaveMissionCode, loadMissionCode, restartMissionCode, saveMissionCode } from "./state";

/** Editor mínimo: solo lo que usan las funciones de state.ts. */
function fakeEditor(initial: string) {
  let text = initial;
  return {
    get text() {
      return text;
    },
    set text(value: string) {
      text = value;
    },
    view: {
      state: {
        get doc() {
          return { toString: () => text, length: text.length };
        },
      },
      dispatch: ({ changes }: { changes: { insert: string } }) => {
        text = changes.insert;
      },
    },
  };
}

describe("código de las misiones", () => {
  const [suma, resta] = missions;
  let editor: ReturnType<typeof fakeEditor>;

  beforeEach(() => {
    localStorage.clear();
    editor = fakeEditor("; mi programa");
    (window as any).codemirror = editor.view;
  });

  afterEach(() => {
    delete (window as any).codemirror;
  });

  it("abre la misión con su código inicial y al salir devuelve el programa anterior", () => {
    loadMissionCode(suma, null);
    expect(editor.text).toBe(suma.starter);

    leaveMissionCode(suma.id);
    expect(editor.text).toBe("; mi programa");
  });

  it("recuerda lo que el alumno escribió en cada misión", () => {
    loadMissionCode(suma, null);
    editor.text = "; avance en suma";
    loadMissionCode(resta, suma.id); // cambia de misión: guarda la anterior
    expect(editor.text).toBe(resta.starter);

    loadMissionCode(suma, resta.id);
    expect(editor.text).toBe("; avance en suma");
  });

  it("volver a empezar pone otra vez el código inicial", () => {
    loadMissionCode(suma, null);
    editor.text = "; algo";
    saveMissionCode(suma.id);
    restartMissionCode(suma);
    expect(editor.text).toBe(suma.starter);
  });
});
