import { IOAddress } from "@vonsim/common/address";
import clsx from "clsx";
import { useAtom, useAtomValue } from "jotai";
import { useEffect, useRef, useState } from "react";

import { cycleAtom, registerAtoms } from "@/computer/cpu/state";
import { dataAddressesAtom } from "@/computer/memory/state";
import { useSimulation } from "@/computer/simulation";
import { usePhone } from "@/hooks/usePhone";
import { useTranslate } from "@/lib/i18n";

import { charFromPhysicalKey, keyCode, keyName, popupMinimizedAtom } from "./state";
import { useSendKey } from "./useSendKey";
import { VirtualKeyboard } from "./VirtualKeyboard";

/** Cuánto queda a la vista la tecla elegida antes de cerrar el popup. */
const CONFIRMATION_MS = 1400;
/** Con menos ancho que este, el teclado completo no entra con teclas cómodas. */
const COMPACT_WIDTH = 560;

type Destination = { address: string; label: string | null };
type Confirmation = { char: string; destination: Destination | null };

/**
 * Popup con el teclado: aparece cuando el programa espera una tecla (INT 6 o IN) y se
 * cierra solo al ingresarla. No bloquea el resto de la pantalla.
 */
export function KeyboardPopup({ className }: { className?: string }) {
  const translate = useTranslate();
  const { status } = useSimulation();
  const sendKey = useSendKey();
  const cycle = useAtomValue(cycleAtom);
  const BL = useAtomValue(registerAtoms.BL) as { unsigned: number };
  const dataAddresses = useAtomValue(dataAddressesAtom);
  const [minimized, setMinimized] = useAtom(popupMinimizedAtom);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const waiting = status.type === "running" && status.waitingForInput;
  const visible = waiting || confirmation !== null;

  // Solo INT 6 guarda la tecla en [BL]; un programa también puede leer el
  // puerto del teclado por su cuenta, con IN.
  const isINT6 = "metadata" in cycle && cycle.metadata?.systemRoutine?.int === 6;
  const destination: Destination | null = isINT6
    ? {
        address: `${BL.unsigned.toString(16).toUpperCase().padStart(2, "0")}h`,
        label: dataAddresses.find(data => data.address === BL.unsigned)?.label ?? null,
      }
    : null;

  const handleChar = (char: string) => {
    if (sendKey(char)) setConfirmation({ char, destination });
  };
  const handleCharRef = useRef(handleChar);
  useEffect(() => {
    handleCharRef.current = handleChar;
  });

  // El popup muestra un momento la tecla elegida y se cierra, salvo que el
  // programa ya esté pidiendo otra: entonces queda abierto.
  useEffect(() => {
    if (!confirmation) return;
    const timer = setTimeout(() => setConfirmation(null), CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [confirmation]);

  // Cada vez que se cierra, la próxima tecla vuelve a abrirlo completo
  useEffect(() => {
    if (!visible) setMinimized(false);
  }, [visible, setMinimized]);

  // También se puede usar el teclado de la computadora
  const popupRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!waiting) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing) return;
      const target = event.target instanceof Element ? event.target : null;
      // No robarle las teclas a otro campo o ventana, ni a un botón enfocado
      if (target?.closest("input, textarea, select")) return;
      const dialog = target?.closest("[role=dialog]");
      if (dialog && dialog !== popupRef.current) return;
      const activates = event.key === "Enter" || event.key === " ";
      if (activates && target?.closest("button, a, [role=button], [role=tab]")) return;

      const char = charFromPhysicalKey(event);
      if (char === null) return;
      event.preventDefault();
      event.stopPropagation();
      handleCharRef.current(char);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [waiting]);

  // Toma el foco al abrirse (así Espacio e Intro no aprietan el botón de
  // ejecutar) y lo devuelve al cerrarse.
  const previousFocusRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!visible) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const popup = popupRef.current;
    popup?.focus({ preventScroll: true });
    return () => {
      const active = document.activeElement;
      if (active === null || active === document.body || popup?.contains(active)) {
        previousFocusRef.current?.focus({ preventScroll: true });
      }
    };
  }, [visible]);

  // El tamaño de las teclas depende del ancho disponible, no de la ventana: el
  // panel de la computadora se puede achicar.
  const [compact, setCompact] = useState(false);
  const landscape = usePhone() === "landscape";
  const widthRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = widthRef.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const update = () => setCompact(element.clientWidth < COMPACT_WIDTH);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={clsx("pointer-events-none", className)}>
      <div ref={widthRef} className="mx-auto flex w-full max-w-[720px] justify-center">
        <div
          ref={popupRef}
          role="dialog"
          aria-label={translate("messages.keyboard-input-required")}
          tabIndex={-1}
          className={clsx(
            "pointer-events-auto rounded-2xl border-2 border-mantis-500 bg-stone-900 shadow-2xl outline-none duration-300 animate-in fade-in slide-in-from-bottom-8 focus-visible:outline-none motion-reduce:animate-none",
            !minimized && "w-full",
          )}
          data-testid="keyboard-popup"
          data-waiting={waiting}
        >
          <div
            className={clsx("flex items-center gap-3 px-3 sm:px-4", landscape ? "py-1" : "py-2.5")}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mantis-700 text-white">
              <span className="icon-[lucide--keyboard] size-6" aria-hidden="true" />
            </span>

            <div className="min-w-0 grow" aria-live="polite">
              {confirmation && !waiting ? (
                <KeyResult {...confirmation} />
              ) : (
                <>
                  <h3 className="text-base font-bold leading-tight text-white sm:text-lg">
                    {translate("messages.keyboard-input-required")}
                  </h3>
                  <p className="text-xs text-stone-300 sm:text-sm">
                    {destination
                      ? translate("computer.keyboard-popup.destination", destination)
                      : translate("messages.keyboard-input-description")}
                    {!compact &&
                      !landscape &&
                      ` ${translate("computer.keyboard-popup.own-keyboard")}`}
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              className="flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-stone-300 hover:bg-stone-800 hover:text-white"
              onClick={() => setMinimized(!minimized)}
              aria-expanded={!minimized}
            >
              <span
                className={clsx(
                  "size-5",
                  minimized ? "icon-[lucide--chevron-up]" : "icon-[lucide--chevron-down]",
                )}
                aria-hidden="true"
              />
              {translate(
                minimized ? "computer.keyboard-popup.show" : "computer.keyboard-popup.hide",
              )}
            </button>
          </div>

          {!minimized && (
            <div
              className={clsx(
                "border-t border-stone-700 transition-opacity",
                !waiting && "pointer-events-none opacity-40",
              )}
            >
              <VirtualKeyboard size={compact ? "compact" : "popup"} onChar={handleChar} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** La tecla elegida, su código ASCII, el puerto donde queda y dónde la guarda INT 6. */
function KeyResult({ char, destination }: Confirmation) {
  const translate = useTranslate();
  return (
    <p
      className="flex flex-wrap items-center gap-2 font-mono text-lg font-bold"
      data-testid="keyboard-popup-result"
    >
      <kbd className="min-w-9 rounded-md border border-b-4 border-stone-600 bg-stone-800 px-2 text-center text-white">
        {keyName(char)}
      </kbd>
      <span className="icon-[lucide--arrow-right] size-4 text-stone-400" aria-hidden="true" />
      <span className="text-fuchsia-300">{keyCode(char)}</span>
      <span className="hidden font-sans text-sm font-normal text-stone-300 sm:inline">
        {translate("computer.keyboard-popup.ascii")}
      </span>
      <span className="icon-[lucide--arrow-right] size-4 text-stone-400" aria-hidden="true" />
      <span className="font-sans text-sm text-orange-300">
        {translate("computer.keyboard-popup.port", { address: IOAddress.format(0x53) })}
      </span>
      {destination && (
        <>
          <span className="icon-[lucide--arrow-right] size-4 text-stone-400" aria-hidden="true" />
          <span className="text-emerald-300">
            {destination.label ?? `[${destination.address}]`}
          </span>
        </>
      )}
    </p>
  );
}
