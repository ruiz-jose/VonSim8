import clsx from "clsx";
import { useEffect, useState } from "react";

import { useTranslate } from "@/lib/i18n";

/** Qué parte de la computadora se encuadra. */
export type ComputerView = "all" | "cpu" | "memory" | "devices";

/**
 * Vistas del diagrama con el celular acostado. Reemplazan a los botones de zoom,
 * porque ahí se acerca con dos dedos. La activa queda sin marcar si el alumno
 * movió el diagrama a mano.
 */
export function ViewControls({
  view,
  hasDevices,
  onChange,
}: {
  view: ComputerView | null;
  hasDevices: boolean;
  onChange: (view: ComputerView) => void;
}) {
  const translate = useTranslate();
  const views: ComputerView[] = ["all", "cpu", "memory"];
  if (hasDevices) views.push("devices");

  return (
    <div
      role="toolbar"
      aria-label={translate("control.view.label")}
      data-testid="view-controls"
      className="absolute bottom-1 left-1 z-40 flex rounded-xl border border-stone-600 bg-stone-900 p-0.5 shadow"
    >
      {views.map(option => (
        <button
          key={option}
          type="button"
          aria-pressed={view === option}
          onClick={() => onChange(option)}
          className={clsx(
            "h-10 min-w-11 rounded-lg px-2 text-xs font-semibold",
            view === option ? "bg-stone-700 text-white" : "text-stone-300",
          )}
        >
          {translate(`control.view.${option}`)}
        </button>
      ))}
      <FullscreenButton />
    </div>
  );
}

/** Esconde la barra del navegador. En iPhone no existe esa opción y no se muestra. */
function FullscreenButton() {
  const translate = useTranslate();
  const [active, setActive] = useState(() => Boolean(document.fullscreenElement));

  useEffect(() => {
    const update = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);

  if (!document.fullscreenEnabled) return null;
  const label = translate(active ? "control.view.exit-fullscreen" : "control.view.fullscreen");

  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        const change = active
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen();
        // Si el navegador no lo permite, queda como estaba
        change.catch(() => undefined);
      }}
      className="flex h-10 min-w-11 items-center justify-center rounded-lg text-stone-300"
    >
      <span
        className={clsx(
          active ? "icon-[lucide--minimize]" : "icon-[lucide--maximize]",
          "block size-5",
        )}
        aria-hidden="true"
      />
    </button>
  );
}
