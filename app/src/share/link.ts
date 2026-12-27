import type { Syntax } from "@vonsim/assembler";
import { deflateSync, inflateSync, strFromU8, strToU8 } from "fflate";

/**
 * Lo que viaja en un enlace compartido. Va después del "#", así que no pasa por
 * ningún servidor y funciona sin conexión:
 *
 * - `#m=suma`   una misión, por su id
 * - `#e=x.asm`  un ejemplo del simulador, por su nombre de archivo
 * - `#p=...`    un programa, comprimido con deflate y en base64url
 * - `#g=primer-ciclo`  el recorrido inicial, «Tu primer ciclo»
 *
 * Con `&s=nasm` se indica que está en sintaxis NASM (sin eso, es MASM). Los
 * enlaces quedan guardados en apuntes y grupos: no cambiar lo que ya se publicó.
 */
export type Shared = {
  syntax: Syntax;
  type: "mission" | "example" | "program" | "guide";
  value: string;
};

/** Límites para no trabar el celular con un enlace roto o armado a mano. */
const MAX_HASH = 20_000;
const MAX_PROGRAM = 100_000;

const KEYS = { mission: "m", example: "e", program: "p", guide: "g" } as const;

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

export function encodeShared({ type, value, syntax }: Shared): string {
  const encoded =
    type === "program"
      ? toBase64Url(deflateSync(strToU8(value), { level: 9 }))
      : encodeURIComponent(value);
  return `#${KEYS[type]}=${encoded}${syntax === "nasm" ? "&s=nasm" : ""}`;
}

/** Enlace completo a este mismo simulador. */
export function sharedUrl(shared: Shared): string {
  return window.location.origin + import.meta.env.BASE_URL + encodeShared(shared);
}

/**
 * Lee lo compartido desde el "#" de la dirección. Devuelve null si no hay nada
 * compartido e "invalid" si el enlace está cortado o dañado.
 */
export function decodeShared(hash: string): Shared | "invalid" | null {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const type = (["mission", "example", "program", "guide"] as const).find(t => params.has(KEYS[t]));
  if (!type) return null;
  if (hash.length > MAX_HASH) return "invalid";

  const syntax: Syntax = params.get("s") === "nasm" ? "nasm" : "masm";
  const raw = params.get(KEYS[type]);
  if (!raw) return "invalid";
  if (type !== "program") return { type, value: raw, syntax };

  try {
    const value = strFromU8(inflateSync(fromBase64Url(raw)));
    if (!value.trim() || value.length > MAX_PROGRAM) return "invalid";
    return { type, value, syntax };
  } catch {
    return "invalid";
  }
}

/** Posición del ";" que empieza el comentario, sin contar los que están entre comillas. */
function commentStart(line: string): number {
  let quote = "";
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === ";") return i;
  }
  return -1;
}

/** Quita los comentarios (y los renglones que solo tenían uno) para achicar el QR. */
export function stripComments(program: string): string {
  return program
    .split("\n")
    .flatMap(line => {
      const start = commentStart(line);
      if (start < 0) return [line.trimEnd()];
      const code = line.slice(0, start).trimEnd();
      return code ? [code] : [];
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
