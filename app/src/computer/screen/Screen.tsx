import { IOAddress } from "@vonsim/common/address";
import { charToDecimal } from "@vonsim/common/ascii";
import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import { Register } from "@/computer/shared/Register";
import { outputLayout } from "@/computer/simple-outputs/layout";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import styles from "./Screen.module.css";
import { screenAtom, screenPortAtom } from "./state";

/** Posiciones de la memoria de video que se ven: las últimas escritas. */
const VISIBLE_CELLS = 8;

/**
 * Pantalla de texto en el puerto 52h. La CPU le manda un carácter por vez (con
 * OUT, o con INT 7); ella lo guarda en su memoria de video y lo dibuja.
 */
export function Screen() {
  const translate = useTranslate();
  const { devices, status } = useSimulation();
  const value = useAtomValue(screenAtom);
  const textRef = useRef<HTMLPreElement>(null);

  // Si el texto no entra, seguir siempre lo último que se escribió
  useEffect(() => {
    const text = textRef.current;
    if (text) text.scrollTop = text.scrollHeight;
  }, [value]);

  if (!devices.screen) return null;

  const { left, top } = outputLayout("screen", devices);

  return (
    <div
      className={clsx(
        "absolute z-10 h-[325px] rounded-xl border border-stone-600 bg-stone-900 [&_*]:z-20",
        // Las luces y la impresora ocupan el lugar de la derecha
        devices.pio || devices.handshake ? "w-[390px]" : "w-[500px]",
      )}
      style={{ left, top }}
      data-testid="screen-device"
    >
      <div className="flex items-center justify-between pr-4">
        <span className="flex w-min items-center gap-2 rounded-br-lg rounded-tl-xl border-b border-r border-stone-600 bg-mantis-700 px-3 py-1 text-xl text-white">
          <span className="icon-[lucide--monitor] size-5" aria-hidden="true" />
          {translate("computer.screen")}
        </span>
        {value.length > 0 && (
          <span className="text-base text-stone-300">
            {translate("computer.screen-characters", value.length)}
          </span>
        )}
      </div>

      <div className={styles.monitor}>
        <div className={styles.glass}>
          <pre ref={textRef} className={styles.text} data-testid="screen-text">
            {value}
            <span className={styles.cursor} aria-hidden="true" />
          </pre>
          {value === "" && <p className={styles.hint}>{translate("computer.screen-empty")}</p>}
        </div>
        <span className={styles.led} data-on={status.type === "running"} aria-hidden="true" />
      </div>

      {/* El puerto queda abajo a la izquierda, donde llegan los buses */}
      <div className="flex items-end gap-3 px-4 pt-2">
        <Register
          name="PORT"
          title={IOAddress.format(0x52)}
          valueAtom={screenPortAtom}
          springs="screen.PORT"
        />
        <span
          className="icon-[lucide--arrow-right] mb-2 size-5 shrink-0 text-stone-400"
          aria-hidden="true"
        />
        <VideoMemory text={value} />
      </div>
    </div>
  );
}

/** Los últimos caracteres guardados en la pantalla, con su código ASCII. */
function VideoMemory({ text }: { text: string }) {
  const translate = useTranslate();
  const first = Math.max(0, text.length - VISIBLE_CELLS);

  return (
    <div className="min-w-0 grow" data-testid="screen-video-memory">
      <span className="block pb-1 text-xs text-stone-400">
        {translate("computer.screen-video-memory")}
      </span>
      <div className="grid grid-cols-8 gap-0.5">
        {Array.from({ length: VISIBLE_CELLS }, (_, i) => {
          const char = text[first + i];
          const last = first + i === text.length - 1;
          return (
            <span
              key={i}
              className={clsx(
                "flex h-9 flex-col items-center justify-center rounded border font-mono leading-none",
                last ? "border-mantis-400 bg-mantis-700/40" : "border-stone-600 bg-stone-800",
              )}
            >
              {char !== undefined && (
                <>
                  <span className="text-sm font-bold text-white">
                    {char === "\n" ? "↵" : char === " " ? "␣" : char}
                  </span>
                  <span className="text-[10px] text-stone-300">
                    {(charToDecimal(char) ?? 0).toString(16).toUpperCase().padStart(2, "0")}h
                  </span>
                </>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}
