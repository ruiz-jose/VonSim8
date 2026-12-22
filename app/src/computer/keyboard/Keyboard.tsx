import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";

import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { keyCode, keyName, lastKeyAtom, popupMinimizedAtom } from "./state";
import { useSendKey } from "./useSendKey";
import { VirtualKeyboard } from "./VirtualKeyboard";

/**
 * El teclado en el diagrama. Las teclas para INT 6 se ingresan en el popup (ver
 * KeyboardPopup), así que acá alcanza con el estado y la última tecla. Con el
 * PIC conectado se muestra completo: cualquier tecla pide una interrupción
 * (IRQ1) en cualquier momento, sin que el programa la espere.
 */
export function Keyboard() {
  const translate = useTranslate();
  const { status, devices } = useSimulation();
  const lastKey = useAtomValue(lastKeyAtom);
  const setMinimized = useSetAtom(popupMinimizedAtom);
  const sendKey = useSendKey();

  if (!devices.keyboard) return null;

  const waiting = status.type === "running" && status.waitingForInput;

  return (
    <div
      className={clsx(
        "absolute left-[1600px] z-10 h-min w-[500px] rounded-xl border bg-stone-900 transition-colors [&_*]:z-20",
        // Sin pantalla sube a su lugar, salvo con PIC: la línea IRQ1 sale de acá abajo
        devices.screen || devices.pic ? "top-[300px]" : "top-0",
        waiting ? "border-mantis-400 ring-4 ring-mantis-400/30" : "border-stone-600",
      )}
      data-testid="keyboard-device"
      data-waiting={waiting}
    >
      <div className="flex items-center justify-between pr-3">
        <span className="flex w-min items-center gap-2 rounded-br-lg rounded-tl-xl border-b border-r border-stone-600 bg-mantis-700 px-3 py-1 text-xl text-white">
          <span className="icon-[lucide--keyboard] size-5" aria-hidden="true" />
          {translate("computer.keyboard")}
        </span>
        {lastKey !== "" && (
          <span className="flex items-center gap-2 text-base text-stone-300">
            {translate("computer.keyboard-popup.last-key")}
            <kbd className="min-w-8 rounded-md border border-b-4 border-stone-600 bg-stone-800 px-2 text-center font-mono text-lg font-bold text-white">
              {keyName(lastKey)}
            </kbd>
            <span className="font-mono text-lg font-bold text-fuchsia-300">{keyCode(lastKey)}</span>
          </span>
        )}
      </div>

      {devices.pic ? (
        <VirtualKeyboard onChar={sendKey} />
      ) : waiting ? (
        <button
          type="button"
          className="m-3 flex w-[474px] items-center justify-center gap-3 rounded-lg bg-mantis-700 px-4 py-3 text-xl font-medium text-white hover:bg-mantis-600"
          onClick={() => setMinimized(false)}
        >
          <span className="size-3 animate-pulse rounded-full bg-white" aria-hidden="true" />
          {translate("computer.keyboard-popup.waiting")}
        </button>
      ) : (
        <p className="p-4 text-base text-stone-300">{translate("computer.keyboard-popup.idle")}</p>
      )}
    </div>
  );
}
