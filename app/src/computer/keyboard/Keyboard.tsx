import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";

import { Register } from "@/computer/shared/Register";
import { keyboardHeight, outputLayout } from "@/computer/simple-outputs/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import { keyboardPortAtom, keyCode, keyName, lastKeyAtom, popupMinimizedAtom } from "./state";
import { useSendKey } from "./useSendKey";
import { VirtualKeyboard } from "./VirtualKeyboard";

/**
 * Teclado en el puerto 53h: guarda el código ASCII de la tecla y la CPU lo toma
 * con IN (o con INT 6). Las teclas se ingresan en el popup (ver KeyboardPopup),
 * así que acá alcanza con el puerto y la última tecla. Con el PIC conectado se
 * muestra completo: cualquier tecla pide una interrupción (IRQ1) en cualquier
 * momento, sin que el programa la espere.
 */
export function Keyboard() {
  const translate = useTranslate();
  const { status, devices } = useSimulation();
  const lastKey = useAtomValue(lastKeyAtom);
  const setMinimized = useSetAtom(popupMinimizedAtom);
  const sendKey = useSendKey();

  if (!devices.keyboard) return null;

  const waiting = status.type === "running" && status.waitingForInput;

  const { left, top } = outputLayout("keyboard", devices);

  return (
    <div
      className={clsx(
        "absolute z-10 rounded-xl border bg-stone-900 transition-colors [&_*]:z-20",
        // Las luces y la impresora ocupan el lugar de la derecha
        devices.pio || devices.handshake ? "w-[390px]" : "w-[500px]",
        waiting ? "border-mantis-400 ring-4 ring-mantis-400/30" : "border-stone-600",
      )}
      style={{ left, top, height: keyboardHeight(!!devices.pic) }}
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

      {/* El puerto queda a la izquierda, donde llegan los buses */}
      <div className="flex h-[88px] items-center gap-3 px-4 pt-2">
        <Register
          name="PORT"
          title={IOAddress.format(0x53)}
          valueAtom={keyboardPortAtom}
          springs="keyboard.PORT"
        />
        {waiting ? (
          <button
            type="button"
            className="flex min-w-0 grow items-center justify-center gap-3 rounded-lg bg-mantis-700 p-3 text-lg font-medium leading-tight text-white hover:bg-mantis-600"
            onClick={() => setMinimized(false)}
          >
            <span
              className="size-3 shrink-0 animate-pulse rounded-full bg-white"
              aria-hidden="true"
            />
            {translate("computer.keyboard-popup.waiting")}
          </button>
        ) : (
          <p className="text-base leading-tight text-stone-300">
            {translate(`computer.keyboard-popup.${devices.pic ? "port-idle" : "idle"}`)}
          </p>
        )}
      </div>

      {devices.pic && <VirtualKeyboard onChar={sendKey} />}
    </div>
  );
}
