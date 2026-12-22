import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";

import styles from "./Screen.module.css";
import { screenAtom } from "./state";

/** Monitor donde se ve lo que el programa escribe con INT 7. */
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

  return (
    <div
      className="absolute left-[1600px] top-0 z-10 h-min w-[500px] rounded-xl border border-stone-600 bg-stone-900 [&_*]:z-20"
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
    </div>
  );
}
