import { getStoredTheme } from "@/lib/theme";
import { encodeShared } from "@/share/link";

/**
 * El simulador estaba en ruiz-jose.github.io/VonSim8/ y el navegador guarda los
 * datos por dirección. La página que quedó ahí (redirect/index.html) manda lo
 * que el alumno tenía en `#v=...`, y acá se guarda una sola vez.
 *
 * main.tsx lo importa antes que nada, porque los átomos leen localStorage al
 * cargarse.
 */
const DONE_KEY = "vonsim8-old-site-imported";
const PROGRAM_KEY = "vonsim-program";
const SETTINGS_KEY = "vonsim-settings";
const MISSION_KEY = "vonsim8-mission";
const PREVIOUS_KEY = "vonsim8-mission-previous";
const CODE_PREFIX = "vonsim8-mission-code-";
const LIST_KEYS = ["vonsim8-missions-done", "vonsim8-tutorials-done", "vonsim8-examples-opened"];
/** Solo se copian tal cual: la app ya tolera cualquier texto en estas claves. */
const PLAIN_KEYS = [
  SETTINGS_KEY,
  PREVIOUS_KEY,
  "vonsim8-theme",
  "vonsim8-share-last",
  "vonsim8-tour-completed",
  "vonsim8-first-steps-completed",
];

function parse(text: string | null | undefined): unknown {
  try {
    return JSON.parse(text ?? "null");
  } catch {
    return null;
  }
}

function list(text: string | null | undefined): string[] {
  const value = parse(text);
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function syntaxOf(settings: string | null | undefined): "masm" | "nasm" {
  const value = parse(settings) as { syntax?: unknown } | null;
  return value?.syntax === "nasm" ? "nasm" : "masm";
}

function save(old: Map<string, string>): string {
  const program = parse(old.get(PROGRAM_KEY));
  const mission = parse(old.get(MISSION_KEY));
  const oldSyntax = syntaxOf(old.get(SETTINGS_KEY));
  const isNew =
    localStorage.getItem(PROGRAM_KEY) === null && localStorage.getItem(MISSION_KEY) === null;

  for (const key of LIST_KEYS) {
    const merged = new Set([...list(localStorage.getItem(key)), ...list(old.get(key))]);
    if (merged.size > 0) localStorage.setItem(key, JSON.stringify([...merged]));
  }

  const sameSyntax = isNew || oldSyntax === syntaxOf(localStorage.getItem(SETTINGS_KEY));
  for (const [key, value] of old) {
    if (!key.startsWith(CODE_PREFIX) || !sameSyntax) continue;
    if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }

  if (isNew) {
    for (const key of PLAIN_KEYS) {
      const value = old.get(key);
      if (value !== undefined) localStorage.setItem(key, value);
    }
    if (typeof program === "string") localStorage.setItem(PROGRAM_KEY, JSON.stringify(program));
    if (typeof mission === "string") localStorage.setItem(MISSION_KEY, JSON.stringify(mission));
    return "";
  }

  // Ya usó la dirección nueva: el programa anterior llega como uno compartido,
  // que pregunta antes de reemplazar lo que haya en el editor.
  const own = typeof mission === "string" ? old.get(PREVIOUS_KEY) : program;
  return typeof own === "string" && own.trim()
    ? encodeShared({ type: "program", value: own, syntax: oldSyntax })
    : "";
}

export function importOldSite() {
  // Lo que se compartió queda como estaba: solo se saca `v`
  const parts = window.location.hash.replace(/^#/, "").split("&");
  const data = parts.find(part => part.startsWith("v="));
  if (data === undefined) return;

  let hash = parts.filter(part => part !== data).join("&");
  try {
    if (localStorage.getItem(DONE_KEY) === null) {
      const saved: unknown = JSON.parse(decodeURIComponent(data.slice(2)));
      if (typeof saved === "object" && saved !== null) {
        const old = new Map(
          Object.entries(saved).filter(
            (entry): entry is [string, string] => typeof entry[1] === "string",
          ),
        );
        const program = save(old);
        localStorage.setItem(DONE_KEY, "true");
        if (!hash) hash = program.replace(/^#/, "");
      }
    }
  } catch {
    // Enlace dañado o sin almacenamiento (modo privado): se abre como siempre
  }

  const { pathname, search } = window.location;
  window.history.replaceState(null, "", pathname + search + (hash ? `#${hash}` : ""));

  // index.html aplica el tema antes de esto, cuando todavía no estaba guardado
  const theme = getStoredTheme();
  if (theme) document.documentElement.classList.toggle("light", theme === "light");
}
