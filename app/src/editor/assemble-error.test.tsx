import { assemble, type AssembleResultError } from "@vonsim/assembler";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { store } from "@/lib/jotai";
import { settingsAtom } from "@/lib/settings";
import { toast } from "@/lib/toast";

import { showAssembleError } from "./assemble-error";
import type { LintableError } from "./diagnostics";

vi.unmock("jotai");
vi.unmock("jotai/react");
vi.unmock("@/lib/settings");
vi.unmock("@/lib/i18n");
vi.mock("@/lib/toast", () => ({ toast: vi.fn() }));

describe("showAssembleError", () => {
  beforeEach(() => {
    vi.mocked(toast).mockClear();
    store.set(settingsAtom, prev => ({ ...prev, language: "es" }));
  });

  it("dice la línea y el motivo del primer error, con un botón para ir ahí", () => {
    const code = "x DB 3\nMOV AL, xx\nHLT";
    const { errors } = assemble(code) as AssembleResultError;
    const message = showAssembleError(errors as LintableError[], code);

    expect(message).toMatch(/^Error en la línea 2: /);
    const shown = vi.mocked(toast).mock.calls[0][0];
    expect(shown).toMatchObject({ title: "Error en la línea 2", variant: "error" });
    expect(shown.action?.props).toMatchObject({ altText: "Ir a la línea" });
  });
});
