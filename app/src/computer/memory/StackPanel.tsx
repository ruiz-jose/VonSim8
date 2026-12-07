import clsx from "clsx";
import { useAtomValue } from "jotai";

import { registerAtoms, showSPAtom } from "@/computer/cpu/state";
import { useSimulation } from "@/computer/simulation";
import { useSettings } from "@/lib/settings";

import { STACK_BOTTOM } from "./stack";
import { describeStackSource, stackOriginsAtom, type StackSource } from "./stack-origin";
import { memoryAtom } from "./state";

/** Cuántas filas se muestran como máximo (las más cercanas al tope). */
const MAX_ROWS = 8;

/** Texto corto de cada fila del panel. */
function rowText(source: StackSource | undefined, value: number): string {
  const hex = `${value.toString(16).toUpperCase().padStart(2, "0")}h`;
  switch (source) {
    case "IP":
      return `retorno a ${hex}`;
    case "FLAGS":
      return "FLAGS guardados";
    case "AL":
    case "BL":
    case "CL":
    case "DL":
      return `copia de ${source}`;
    default:
      return "dato";
  }
}

/**
 * La pila dibujada como una pila de verdad: el tope arriba, el fondo abajo.
 * En la grilla de memoria la pila crece hacia la izquierda en la última fila,
 * y eso cuesta verlo; acá cada PUSH agrega una fila arriba y cada POP la saca.
 */
export function StackPanel() {
  const showSP = useAtomValue(showSPAtom);
  const sp = Number(useAtomValue(registerAtoms.SP).valueOf());
  const memory = useAtomValue(memoryAtom);
  const origins = useAtomValue(stackOriginsAtom);
  const [settings, setSettings] = useSettings();
  const { devices } = useSimulation();

  if (!showSP) return null;

  // A la derecha del panel "Ciclo de instrucción". Con el PIC ese panel pasa a
  // la izquierda de la CPU, así que la pila va debajo de él; si el panel del
  // ciclo está oculto, la pila ocupa su lugar.
  const position = !settings.showCyclePanel
    ? "left-[20px] top-[520px]"
    : devices.pic
      ? "left-[-460px] top-[460px]"
      : "left-[460px] top-[520px]";

  const setVisible = (visible: boolean) =>
    setSettings(prev => ({ ...prev, showStackPanel: visible }));

  // Oculto: queda un botón chico para volver a mostrarlo
  if (!settings.showStackPanel) {
    return (
      <button
        type="button"
        onClick={() => setVisible(true)}
        className={clsx(
          "absolute z-10 flex items-center gap-1 rounded-lg border border-yellow-500/70 bg-stone-900 px-2 py-1 text-sm font-medium text-yellow-300 shadow-lg hover:bg-stone-800",
          position,
        )}
        title="Mostrar el panel Pila"
        data-testid="stack-panel-show"
      >
        <span aria-hidden="true" className="icon-[lucide--layers] size-4" />
        Mostrar pila
      </button>
    );
  }

  const rows: { address: number; value: number; source: StackSource | undefined }[] = [];
  for (let address = sp; address < STACK_BOTTOM; address++) {
    rows.push({ address, value: Number(memory[address].unsigned), source: origins[address] });
  }
  const hidden = Math.max(0, rows.length - MAX_ROWS);
  const shown = rows.slice(0, MAX_ROWS);
  const spHex = sp.toString(16).toUpperCase().padStart(2, "0");

  return (
    <div
      className={clsx(
        "absolute z-10 w-[230px] rounded-lg border border-stone-600 bg-stone-900 shadow-2xl [&_*]:z-20",
        position,
      )}
      data-testid="stack-panel"
    >
      <div className="flex items-start justify-between">
        <span className="block w-min whitespace-nowrap rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-yellow-500 px-2 py-1 text-2xl text-stone-900 shadow">
          Pila
        </span>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="m-1.5 flex items-center gap-1 rounded px-1.5 py-0.5 text-xs text-stone-400 hover:bg-stone-700 hover:text-white"
          title="Ocultar el panel Pila (se vuelve a mostrar desde el botón o la configuración)"
        >
          <span aria-hidden="true" className="icon-[lucide--eye-off] size-3.5" />
          Ocultar
        </button>
      </div>

      <div className="p-3 font-sans text-sm text-stone-200">
        <p className="mb-2 text-xs text-stone-400">
          PUSH, CALL e INT agregan arriba. POP, RET e IRET sacan de arriba.
        </p>

        {rows.length === 0 ? (
          <p className="rounded border border-dashed border-yellow-500/60 px-2 py-3 text-center text-xs text-stone-400">
            Pila vacía. SP = FFh (el fondo).
          </p>
        ) : (
          <ol className="flex flex-col gap-1">
            {shown.map((row, index) => (
              <li
                key={row.address}
                title={row.source ? describeStackSource(row.source, row.value) : "Dato de la pila"}
                className={clsx(
                  "flex items-center gap-2 rounded border px-2 py-1",
                  index === 0
                    ? "border-yellow-400 bg-yellow-950/60"
                    : "border-stone-600 bg-stone-800",
                )}
              >
                <span className="font-mono text-xs text-stone-400">
                  {row.address.toString(16).toUpperCase()}h
                </span>
                <span className="font-mono text-base font-bold text-white">
                  {row.value.toString(16).toUpperCase().padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 truncate text-xs text-yellow-200">
                  {rowText(row.source, row.value)}
                </span>
                {index === 0 && (
                  <span className="rounded bg-yellow-300 px-1 text-[10px] font-bold text-stone-900">
                    ← SP
                  </span>
                )}
              </li>
            ))}
            {hidden > 0 && (
              <li className="px-2 text-center text-xs text-stone-400">
                … {hidden} {hidden === 1 ? "dato más" : "datos más"} abajo
              </li>
            )}
          </ol>
        )}

        <div className="mt-1 border-t-4 border-double border-stone-500 pt-1 text-center text-[10px] uppercase tracking-wide text-stone-500">
          fondo (FFh)
        </div>
        <p className="mt-2 text-center font-mono text-xs text-stone-400">SP = {spHex}h</p>
      </div>
    </div>
  );
}
