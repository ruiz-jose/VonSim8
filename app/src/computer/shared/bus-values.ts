/**
 * @fileoverview
 * Valor que viaja por cada bus durante una animación.
 *
 * Cada vez que se genera el recorrido (path SVG) de una transferencia, se
 * anota de qué registro sale el dato (`tagPathSource`). Cuando `anim()`
 * arranca la animación de ese recorrido, se lee el valor actual del
 * registro de origen (`startBusValue`) y se guarda en `busValueAtoms`.
 * El componente `<BusValueTag />` dibuja ese valor y lo mueve junto a la
 * punta de la animación, desde el origen hasta el destino.
 *
 * Al final del recorrido la etiqueta se apoya justo sobre el lugar donde se
 * va a mostrar el nuevo valor (el número del registro, de la celda de
 * memoria o del puerto). Ese lugar se marca en el DOM con
 * `data-value-anchor` (por ejemplo "cpu.MBR", "memory.16", "pio.PA").
 * El destino se puede anotar con `tagPathTarget`; si no se anota, se usa el
 * valor más cercano a la punta del recorrido.
 */

import type { Byte } from "@vonsim/common/byte";
import { atom, type PrimitiveAtom } from "jotai";

import { MARAtom, MBRAtom, registerAtoms } from "@/computer/cpu/state";
import { store } from "@/lib/jotai";

export type BusKey =
  | "cpu.internalBus.data"
  | "cpu.internalBus.address"
  | "bus.data"
  | "bus.address";

export type BusValue = {
  /** Recorrido (path SVG) de la animación a la que pertenece este valor */
  path: string;
  /** Texto a mostrar, por ejemplo "0A" */
  text: string;
  /**
   * Dónde se apoya la etiqueta al llegar: valor de `data-value-anchor`,
   * `null` para quedarse en la punta del recorrido, o `undefined` para
   * buscar el valor más cercano a la punta.
   */
  target?: string | null;
};

const busValueAtom = () => atom(null as BusValue | null) as PrimitiveAtom<BusValue | null>;

export const busValueAtoms: Record<BusKey, PrimitiveAtom<BusValue | null>> = {
  "cpu.internalBus.data": busValueAtom(),
  "cpu.internalBus.address": busValueAtom(),
  "bus.data": busValueAtom(),
  "bus.address": busValueAtom(),
};

/** De dónde sale el dato: nombre de registro o valor ya conocido. */
type PathSource = string | Byte<8> | Byte<16>;

const pathSources = new Map<string, PathSource>();

/**
 * Anota de dónde sale el dato que viaja por `path`.
 * Devuelve el mismo `path` para poder usarlo en una sola línea.
 */
export function tagPathSource(path: string, source: PathSource | null | undefined): string {
  if (path && source) pathSources.set(path, source);
  return path;
}

/** A dónde llega el dato: anclaje fijo, o función que lo calcula al arrancar. */
type PathTarget = string | null | (() => string | null);

const pathTargets = new Map<string, PathTarget>();

/**
 * Anota dónde se va a mostrar el dato que viaja por `path` (valor de
 * `data-value-anchor`). Con `null` la etiqueta queda en la punta del
 * recorrido (por ejemplo, una dirección que sale hacia la memoria).
 * Devuelve el mismo `path` para poder usarlo en una sola línea.
 */
export function tagPathTarget(path: string, target: PathTarget): string {
  if (path) pathTargets.set(path, target);
  return path;
}

/** Anclaje del valor de un registro de la CPU ("MBR top" → "cpu.MBR"). */
export function cpuRegisterAnchor(register: string): string | null {
  const base = register.replace(/\.(l|h)$/, "").replace(/ (top|bottom)$/, "");
  if (["left", "right", "result", "left end", "right end", "result start"].includes(base)) {
    return null; // entradas y salida de la ALU: no muestran el valor en una caja
  }
  return `cpu.${base}`;
}

/** Anclaje de la celda de memoria apuntada por MAR. */
export function memoryCellAtMAR(): string | null {
  try {
    return `memory.${Number(store.get(MARAtom))}`;
  } catch {
    return null;
  }
}

const PIO_PORTS: Record<number, string> = {
  0x30: "pio.PA",
  0x31: "pio.PB",
  0x32: "pio.CA",
  0x33: "pio.CB",
};

/** Anclaje del registro del PIO apuntado por MAR. */
export function pioRegisterAtMAR(): string | null {
  try {
    return PIO_PORTS[Number(store.get(MARAtom))] ?? null;
  } catch {
    return null;
  }
}

function resolvePathTarget(path: string): string | null | undefined {
  if (!pathTargets.has(path)) return undefined;
  const target = pathTargets.get(path);
  return typeof target === "function" ? target() : (target ?? null);
}

/** Formatea un byte como lo muestran los registros, sin la "h": "0A". */
export function formatBusValue(value: Byte<8> | Byte<16>): string {
  return value.low.toString("hex");
}

function readRegister(name: string): Byte<8> | Byte<16> | null {
  const base = name.replace(/\.(l|h)$/, "");
  if (base === "MBR" || base === "mbr") return store.get(MBRAtom);
  if (base === "MAR" || base === "mar") return store.get(MARAtom);
  const atomForRegister =
    registerAtoms[name] ?? registerAtoms[base] ?? registerAtoms[base.toUpperCase()];
  if (!atomForRegister) return null;
  const value = store.get(atomForRegister);
  return value && typeof value.toString === "function" ? (value as Byte<8> | Byte<16>) : null;
}

/** Devuelve el texto del valor que viaja por `path`, o null si no se sabe. */
export function resolvePathValue(path: string): string | null {
  const source = pathSources.get(path);
  if (!source) return null;
  try {
    const value = typeof source === "string" ? readRegister(source) : source;
    return value ? formatBusValue(value) : null;
  } catch {
    return null;
  }
}

const BUS_PATH_KEY = /^((?:cpu\.internalBus|bus)\.(?:data|address))\.path$/;

/**
 * Llamado por `anim()` con cada animación. Si arranca el recorrido de un bus,
 * guarda el valor que va a viajar por él.
 */
export function startBusValue(key: string, from: unknown) {
  const match = BUS_PATH_KEY.exec(key);
  if (!match || typeof from !== "string") return;
  const bus = match[1] as BusKey;
  const text = resolvePathValue(from);
  store.set(
    busValueAtoms[bus],
    text ? { path: from, text, target: resolvePathTarget(from) } : null,
  );
}
