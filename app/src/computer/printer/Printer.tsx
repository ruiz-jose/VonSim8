import { to } from "@react-spring/web";
import { decimalToChar, displayCharacter } from "@vonsim/common/ascii";
import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useEffect, useRef } from "react";

import {
  PRINTER_HEIGHT,
  PRINTER_LEFT,
  PRINTER_TOP,
  PRINTER_WIDTH,
} from "@/computer/handshake/layout";
import { animated, getSpring } from "@/computer/shared/springs";
import { useSimulation } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

import styles from "./Printer.module.css";
import { BUFFER_SIZE, bufferAtom, paperAtom } from "./state";

/**
 * Impresora: a la izquierda el buffer, donde los caracteres esperan su turno, y
 * a la derecha el papel. El carácter que se está imprimiendo aparece de a poco.
 */
export function Printer() {
  const translate = useTranslate();
  const { devices } = useSimulation();
  const [settings] = useSettings();
  const buffer = useAtomValue(bufferAtom);
  const paper = useAtomValue(paperAtom);
  const paperRef = useRef<HTMLPreElement>(null);

  // Si el texto no entra, seguir siempre lo último que se imprimió
  useEffect(() => {
    const element = paperRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [paper, buffer]);

  if (!devices.printer) return null;

  const status = buffer.length >= BUFFER_SIZE ? "full" : buffer.length > 0 ? "printing" : "idle";
  const current = buffer.length > 0 ? buffer[0].unsigned : null;
  const progress = getSpring("printer.printing.progress");
  const opacity = getSpring("printer.printing.opacity");

  return (
    <div
      className="absolute z-10 flex flex-col rounded-lg border border-stone-600 bg-stone-900 [&_*]:z-20"
      style={{
        left: PRINTER_LEFT,
        top: PRINTER_TOP,
        width: PRINTER_WIDTH,
        height: PRINTER_HEIGHT,
      }}
      data-testid="printer"
    >
      <div className="flex min-h-0 flex-1 gap-3 pr-3">
        <div className="flex w-[212px] shrink-0 flex-col">
          <div className="flex items-center gap-2">
            <span className="flex w-min items-center gap-2 rounded-br-lg rounded-tl-lg border-b border-r border-stone-600 bg-mantis-700 px-2 py-1 text-2xl text-white">
              <span className="icon-[lucide--printer] size-5" aria-hidden="true" />
              {translate("computer.printer.name")}
            </span>
          </div>

          <div className="mt-auto pb-2 pl-3">
            <div className="flex items-baseline justify-between pb-1 text-xs text-stone-300">
              <span>{translate("computer.printer.buffer")}</span>
              <span>{translate("computer.printer.used", [buffer.length, BUFFER_SIZE])}</span>
            </div>
            <div className="grid grid-cols-5 gap-1" data-testid="printer-buffer">
              {Array.from({ length: BUFFER_SIZE }, (_, i) => (
                <BufferCell key={i} value={buffer[i]?.unsigned ?? null} next={i === 0} />
              ))}
            </div>
            <div
              className={clsx(
                "mt-2 flex items-center gap-1.5 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-xs font-medium",
                status === "idle" && "border-stone-700 text-stone-300",
                status === "printing" && "border-mantis-600/60 bg-mantis-950/50 text-mantis-300",
                status === "full" && "border-amber-500/70 bg-amber-950/60 text-amber-200",
              )}
              data-testid="printer-status"
            >
              <span
                aria-hidden="true"
                className={clsx(
                  "size-3.5 shrink-0",
                  status === "idle" && "icon-[lucide--hourglass]",
                  status === "printing" && "icon-[lucide--printer]",
                  status === "full" && "icon-[lucide--octagon-x]",
                )}
              />
              {status === "printing"
                ? translate("computer.printer.status.printing", displayCharacter(current!) ?? "")
                : translate(`computer.printer.status.${status}`)}
            </div>
          </div>
        </div>

        <div className={clsx(styles.machine, "min-w-0 flex-1 pb-3")}>
          <div className={styles.outlet}>
            <pre ref={paperRef} className={styles.paper} data-testid="printer-paper">
              {paper === "" && current === null ? (
                <span className={styles.hint}>{translate("computer.printer.empty")}</span>
              ) : (
                <>
                  {paper}
                  {/* Todavía no está en el papel: se va marcando mientras se imprime */}
                  {current !== null && current > 32 && (
                    <animated.span
                      aria-hidden="true"
                      style={{ opacity: to([progress, opacity], (p, o) => p * o) }}
                    >
                      {decimalToChar(current)}
                    </animated.span>
                  )}
                </>
              )}
            </pre>
          </div>
          <div className={styles.body}>
            <span className={styles.slot} />
            <span className={styles.progress}>
              <animated.span
                className="block h-full bg-[#4ade80]"
                style={{ width: progress.to(t => `${t * 100}%`), opacity }}
              />
            </span>
            <span className={styles.led} data-status={status} />
          </div>
          <span className="pt-1.5 text-center text-[11px] leading-none text-stone-300">
            {translate("computer.printer.speed", settings.printerSpeed)}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Un lugar del buffer. El primero es el que se está imprimiendo. */
function BufferCell({ value, next }: { value: number | null; next: boolean }) {
  return (
    <span
      className={clsx(
        "flex h-10 flex-col items-center justify-center rounded border font-mono leading-none",
        value === null
          ? "border-dashed border-stone-600"
          : next
            ? "border-mantis-400 bg-mantis-700/40"
            : "border-stone-600 bg-stone-800",
      )}
    >
      {value !== null && (
        <>
          <span className={clsx("font-bold text-white", value > 32 ? "text-base" : "text-[10px]")}>
            {value === 10 ? "↵" : value === 32 ? "␣" : displayCharacter(value)}
          </span>
          <span className="text-[10px] text-stone-300">
            {value.toString(16).toUpperCase().padStart(2, "0")}h
          </span>
        </>
      )}
    </span>
  );
}
