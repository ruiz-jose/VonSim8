import { beforeEach, describe, expect, it, vi } from "vitest";

import { decodeShared } from "@/share/link";

import { importOldSite } from "./import-old-site";

const json = JSON.stringify;

// setupTests reemplaza localStorage por un mock vacío
const data = new Map<string, string>();
const storage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => void data.set(key, value),
};

function arrive(saved: Record<string, string>, shared = "") {
  const hash = `${shared ? `${shared}&` : ""}v=${encodeURIComponent(json(saved))}`;
  window.history.replaceState(null, "", `/#${hash}`);
  importOldSite();
}

describe("importOldSite", () => {
  beforeEach(() => {
    data.clear();
    vi.stubGlobal("localStorage", storage);
  });

  const old = {
    "vonsim-program": json("mov al, 1 ; ñandú & más"),
    "vonsim-settings": json({ syntax: "nasm" }),
    "vonsim8-missions-done": json(["a", "b"]),
    "vonsim8-mission-code-a": "hlt",
    "otra-clave": "x",
  };

  it("copia todo si la dirección nueva está sin usar", () => {
    arrive(old);
    expect(data.get("vonsim-program")).toBe(old["vonsim-program"]);
    expect(data.get("vonsim-settings")).toBe(old["vonsim-settings"]);
    expect(data.get("vonsim8-missions-done")).toBe(old["vonsim8-missions-done"]);
    expect(data.get("vonsim8-mission-code-a")).toBe("hlt");
    expect(data.has("otra-clave")).toBe(false);
    expect(window.location.hash).toBe("");
  });

  it("conserva lo compartido en el enlace", () => {
    arrive(old, "m=suma&s=nasm");
    expect(window.location.hash).toBe("#m=suma&s=nasm");
    expect(data.get("vonsim-program")).toBe(old["vonsim-program"]);
  });

  it("si ya hay trabajo, suma el avance y ofrece el programa anterior sin pisar nada", () => {
    data.set("vonsim-program", json("nuevo"));
    data.set("vonsim8-missions-done", json(["b", "c"]));
    arrive(old);
    expect(data.get("vonsim-program")).toBe(json("nuevo"));
    expect(JSON.parse(data.get("vonsim8-missions-done")!)).toEqual(["b", "c", "a"]);
    // El código de las misiones está en la otra sintaxis
    expect(data.has("vonsim8-mission-code-a")).toBe(false);
    expect(decodeShared(window.location.hash)).toEqual({
      type: "program",
      value: "mov al, 1 ; ñandú & más",
      syntax: "nasm",
    });
  });

  it("importa una sola vez", () => {
    arrive(old);
    data.set("vonsim-program", json("más nuevo"));
    arrive(old);
    expect(data.get("vonsim-program")).toBe(json("más nuevo"));
    expect(window.location.hash).toBe("");
  });

  it("ignora datos dañados", () => {
    window.history.replaceState(null, "", "/#m=suma&v=%7Bx");
    importOldSite();
    expect(window.location.hash).toBe("#m=suma");
    arrive({ "vonsim8-missions-done": "roto", "vonsim-program": "{}" });
    expect(data.has("vonsim8-missions-done")).toBe(false);
    expect(data.has("vonsim-program")).toBe(false);
  });
});
