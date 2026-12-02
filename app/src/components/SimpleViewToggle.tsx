import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Switch } from "@/components/ui/Switch";
import { programDevicesAtom, simpleViewExtrasAtom } from "@/computer/simple-view";
import { useSettings } from "@/lib/settings";

export const SIMPLE_VIEW_DESCRIPTION =
  "Muestra solo la CPU, los buses y la memoria. El PIC, los dispositivos y FLAGS aparecen cuando el programa los usa.";

/**
 * Activa o desactiva la vista simple. Al activarla, la computadora pasa a
 * mostrar solo los dispositivos que usa el último programa ejecutado.
 */
export function useToggleSimpleView() {
  const [, setSettings] = useSettings();
  const programDevices = useAtomValue(programDevicesAtom);

  return (value: boolean) =>
    setSettings(prev => ({
      ...prev,
      simpleView: value,
      devices: value ? programDevices : prev.devices,
    }));
}

/** Interruptor sobre la vista de la computadora, con lo que el programa agregó. */
export function SimpleViewToggle({ className }: { className?: string }) {
  const [settings] = useSettings();
  const toggle = useToggleSimpleView();
  const extras = useAtomValue(simpleViewExtrasAtom);
  const on = settings.simpleView;

  return (
    <div
      className={clsx(
        "pointer-events-auto max-w-[min(22rem,calc(100%-5rem))] rounded-lg border border-stone-700 bg-stone-900/90 px-3 py-2 text-stone-200 shadow-lg backdrop-blur-sm",
        className,
      )}
      data-testid="simple-view-toggle"
    >
      <label className="flex cursor-pointer items-center gap-2" title={SIMPLE_VIEW_DESCRIPTION}>
        <span
          className={clsx(
            "block size-4 shrink-0",
            on ? "icon-[lucide--eye] text-mantis-400" : "icon-[lucide--layout-grid] text-stone-400",
          )}
          aria-hidden
        />
        <span className="text-sm font-semibold">Vista simple</span>
        <Switch
          className="ml-auto scale-75"
          checked={on}
          onCheckedChange={toggle}
          aria-label="Vista simple"
        />
      </label>
      {on && extras.length > 0 && (
        <p className="mt-1 text-xs leading-snug text-stone-400">
          Este programa usa: <span className="font-medium text-amber-300">{extras.join(", ")}</span>
        </p>
      )}
    </div>
  );
}
