import type { EditorView } from "@codemirror/view";
import clsx from "clsx";
import { atom, useAtomValue } from "jotai";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { Slider } from "@/components/ui/Slider";
import { store } from "@/lib/jotai";
import { useSettings } from "@/lib/settings";

import { barButton } from "./bar-button";
import { goToFirstError } from "./diagnostics";
import { useSavedProgram } from "./files";

export const lintErrorsAtom = atom(0);
/** 1-based line of the first assembler error, or 0 when there are none. */
export const firstErrorLineAtom = atom(0);

// Átomos para manejar el estado del archivo
const _fileHandleAtom = atom(null as any);
export const fileHandleAtom = atom(
  get => get(_fileHandleAtom),
  (get, set, newValue: any) => {
    set(_fileHandleAtom, newValue);
  },
);
export const lastSavedProgramAtom = atom("");

/** Hay un archivo abierto y el programa ya no es igual al del archivo. */
export function useUnsavedChanges(): boolean {
  const fileHandle = useAtomValue(fileHandleAtom);
  const lastSaved = useAtomValue(lastSavedProgramAtom);
  const program = useSavedProgram();
  return Boolean(fileHandle) && lastSaved !== program;
}

/** Deja de editar el archivo abierto: el programa nuevo viene de otro lado. */
export function forgetFile(program: string) {
  store.set(fileHandleAtom, null);
  store.set(lastSavedProgramAtom, program);
}

/** Pie del editor en la computadora: dónde se guarda el programa y si tiene errores. */
export function StatusBar() {
  const fileHandle = useAtomValue(fileHandleAtom);
  const unsavedChanges = useUnsavedChanges();

  return (
    <div
      data-testid="status-bar"
      className="flex items-center gap-2 border-t border-stone-700 bg-stone-800 py-1 pl-3 pr-1.5 font-sans text-xs text-stone-300"
    >
      {fileHandle ? (
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="icon-[lucide--file-text] size-4 shrink-0" aria-hidden />
          <span className="truncate font-medium text-white">{fileHandle.name}</span>
          {unsavedChanges && <span className="shrink-0 text-orange-300">sin guardar</span>}
        </span>
      ) : (
        <span className="truncate">Se guarda solo en este navegador</span>
      )}
      <EditorIndicators />
    </div>
  );
}

/** Control del tamaño de la letra del editor. */
export function FontSizeSlider() {
  const [settings, setSettings] = useSettings();
  return (
    <>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-sm font-medium text-white">Tamaño de la letra</span>
        <span className="ml-auto text-xs text-stone-400">{settings.editorFontSize}px</span>
      </div>
      <Slider
        value={[settings.editorFontSize]}
        min={8}
        max={64}
        step={1}
        onValueChange={([value]) => setSettings(prev => ({ ...prev, editorFontSize: value }))}
        className="w-full"
      />
      <div className="mt-2 flex justify-between text-xs text-stone-500">
        <span>8</span>
        <span>64</span>
      </div>
    </>
  );
}

/**
 * Tamaño de la letra y errores. Con `compact` quedan solo los errores, con el
 * ícono y la cantidad: el tamaño de la letra está en el menú «Más».
 */
export function EditorIndicators({ compact = false }: { compact?: boolean }) {
  const lintErrors = useAtomValue(lintErrorsAtom);
  const firstErrorLine = useAtomValue(firstErrorLineAtom);
  const hasErrors = lintErrors > 0;

  return (
    <div className="ml-auto flex shrink-0 items-center gap-1">
      {!compact && (
        <Popover>
          <PopoverTrigger asChild>
            <button
              className={clsx(barButton, "!h-7 !px-1.5")}
              aria-label="Ajustar tamaño de fuente del editor"
              title="Tamaño de la letra"
              type="button"
            >
              <span className="icon-[lucide--a-large-small] size-5" aria-hidden />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-4 font-sans">
            <FontSizeSlider />
          </PopoverContent>
        </Popover>
      )}
      {/* Al hacer clic lleva a la primera línea con error */}
      <button
        type="button"
        data-testid="lint-errors"
        disabled={!hasErrors}
        onClick={() => {
          if (window.codemirror) goToFirstError(window.codemirror as unknown as EditorView);
        }}
        title={hasErrors ? "Ir a la primera línea con error" : undefined}
        className={clsx(
          "flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold transition-colors",
          compact ? "h-9" : "h-7",
          hasErrors ? "bg-red-500/20 text-red-300 hover:bg-red-500/30" : "text-green-300",
        )}
      >
        <span
          className={clsx(
            "size-4 shrink-0",
            hasErrors ? "icon-[lucide--circle-alert]" : "icon-[lucide--circle-check]",
          )}
          aria-hidden
        />
        {hasErrors && <span>{lintErrors}</span>}
        <span className={clsx(compact && "sr-only", hasErrors && "-ml-0.5")}>
          {hasErrors ? (lintErrors > 1 ? "errores" : "error") : "Sin errores"}
          {hasErrors && firstErrorLine > 0 && ` · línea ${firstErrorLine}`}
        </span>
      </button>
    </div>
  );
}
