import type { EditorView } from "@codemirror/view";
import clsx from "clsx";
import { atom, useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect } from "react";

import { Button } from "@/components/ui/Button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { Slider } from "@/components/ui/Slider";
import { Tooltip } from "@/components/ui/Tooltip";
import { joinSpanish } from "@/computer/simple-view";
import { showDevicesForProgram } from "@/computer/simulation";
import { useTranslate } from "@/lib/i18n";
import { store } from "@/lib/jotai";
import { useSettings } from "@/lib/settings";
import { inSyntax } from "@/lib/syntax";
import { toast } from "@/lib/toast";
import { MissionsButton } from "@/missions/MissionsPanel";
import { ShareButton } from "@/share/ShareButton";

import { goToFirstError } from "./diagnostics";
import { ExamplesPopover } from "./examples/ExamplesPopover";
import type { Ejemplo } from "./examples/groups";
import { getSavedProgram } from "./files";

export const lintErrorsAtom = atom(0);
/** 1-based line of the first assembler error, or 0 when there are none. */
export const firstErrorLineAtom = atom(0);

// Átomos para manejar el estado del archivo
const _fileHandleAtom = atom(null as any);
const fileHandleAtom = atom(
  get => get(_fileHandleAtom),
  (get, set, newValue: any) => {
    set(_fileHandleAtom, newValue);
  },
);
const lastSavedProgramAtom = atom("");
const programAtom = atom(() => {
  if (typeof window !== "undefined" && window.codemirror) {
    return window.codemirror.state.doc.toString();
  }
  return getSavedProgram() || "";
});
const dirtyAtom = atom(get => get(lastSavedProgramAtom) !== get(programAtom));

/** Deja de editar el archivo abierto: el programa nuevo viene de otro lado. */
export function forgetFile(program: string) {
  store.set(fileHandleAtom, null);
  store.set(lastSavedProgramAtom, program);
}

// Type declaration for File System Access API
declare global {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface FileSystemFileHandle {
    getFile(): Promise<File>;
    requestPermission(descriptor?: FileSystemHandlePermissionDescriptor): Promise<PermissionState>;
    name: string;
    createWritable(options?: any): Promise<any>;
  }
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Window {
    showOpenFilePicker?(options?: any): Promise<FileSystemFileHandle[]>;
    showSaveFilePicker?(options?: any): Promise<FileSystemFileHandle>;
  }
}

const supportsNativeFileSystem = "showSaveFilePicker" in window;

export function StatusBar() {
  const translate = useTranslate();
  // Tamaño de fuente del editor
  const [settings, setSettings] = useSettings();
  const lintErrors = useAtomValue(lintErrorsAtom);
  const firstErrorLine = useAtomValue(firstErrorLineAtom);
  const fileHandle = useAtomValue(fileHandleAtom);
  const setFileHandle = useSetAtom(fileHandleAtom);
  const setLastSavedProgram = useSetAtom(lastSavedProgramAtom);
  const dirty = useAtomValue(dirtyAtom);

  const unsavedChanges = fileHandle && dirty;

  // Sincronizar el estado del programa cuando cambie
  useEffect(() => {
    if (window.codemirror) {
      const updateListener = () => {
        // Actualizar el programAtom cuando cambie el contenido
        // Esto se maneja automáticamente por el syncStatePlugin
      };

      window.codemirror.dom.addEventListener("input", updateListener);
      return () => {
        window.codemirror.dom.removeEventListener("input", updateListener);
      };
    }
  }, []);

  // Abrir archivo desde la PC
  const openFileFromPC = useCallback(async () => {
    if (!supportsNativeFileSystem) {
      toast({ title: translate("editor.files.unsupported"), variant: "error" });
      return;
    }
    if (unsavedChanges) {
      const discard = confirm(translate("editor.files.unsaved"));
      if (!discard) return;
    }
    try {
      const [fileHandle] = await window.showOpenFilePicker({
        multiple: false,
        excludeAcceptAllOption: true,
        types: [{ accept: { "text/plain": [".txt", ".asm", ".vonsim"] } }],
      });
      const status = await fileHandle.requestPermission({ mode: "readwrite" });
      if (status === "granted") {
        setFileHandle(fileHandle);
        const file = await fileHandle.getFile();
        const source = await file.text();
        setLastSavedProgram(source);
        window.codemirror!.dispatch({
          changes: { from: 0, to: window.codemirror!.state.doc.length, insert: source },
        });
      }
    } catch (error) {
      console.error(error);
      toast({ title: translate("editor.files.open-error"), variant: "error" });
    }
  }, [unsavedChanges, setFileHandle, setLastSavedProgram, translate]);

  // Abrir ejemplo
  const openExample = useCallback(
    (ejemplo: Ejemplo): boolean => {
      if (unsavedChanges) {
        const discard = confirm(translate("editor.files.unsaved"));
        if (!discard) return false;
      }
      setFileHandle(null);
      const contenido = inSyntax(ejemplo.contenido);
      setLastSavedProgram(contenido);
      window.codemirror!.dispatch({
        changes: { from: 0, to: window.codemirror!.state.doc.length, insert: contenido },
      });
      // Se muestran ya los dispositivos que usa el ejemplo (teclado, PIC, luces…),
      // así el alumno no tiene que activarlos a mano desde la configuración.
      const extras = showDevicesForProgram(contenido);
      toast({
        title: `Ejemplo cargado: ${ejemplo.nombre}`,
        description:
          extras.length > 0
            ? `Este programa usa ${joinSpanish(extras)}, así que ya se muestran en la computadora.`
            : undefined,
        variant: "info",
      });
      return true;
    },
    [unsavedChanges, setFileHandle, setLastSavedProgram, translate],
  );

  const saveFile = useCallback(async () => {
    if (!supportsNativeFileSystem) {
      toast({ title: translate("editor.files.unsupported"), variant: "error" });
      return;
    }

    if (!fileHandle) {
      toast({ title: "No hay archivo abierto para guardar", variant: "error" });
      return;
    }

    if (!unsavedChanges) return;

    try {
      const source = window.codemirror!.state.doc.toString();
      const writable = await fileHandle.createWritable({ keepExistingData: false });
      await writable.write(source);
      await writable.close();
      setLastSavedProgram(source);
      toast({ title: "Archivo guardado", variant: "info" });
    } catch (error) {
      console.error(error);
      toast({ title: translate("editor.files.save-error"), variant: "error" });
    }
  }, [fileHandle, unsavedChanges, setLastSavedProgram, translate]);

  const saveFileAs = useCallback(async () => {
    const source = window.codemirror!.state.doc.toString();
    const filename = fileHandle?.name || `vonsim-${new Date().toISOString().slice(0, 10)}.asm`;

    if (supportsNativeFileSystem) {
      try {
        const fileHandle = await window.showSaveFilePicker({
          suggestedName: filename,
          excludeAcceptAllOption: true,
          types: [{ accept: { "text/plain": [".txt", ".asm", ".vonsim"] } }],
        });
        const status = await fileHandle.requestPermission({ mode: "readwrite" });
        if (status === "granted") {
          setFileHandle(fileHandle);
          const writable = await fileHandle.createWritable({ keepExistingData: false });
          await writable.write(source);
          await writable.close();
          setLastSavedProgram(source);
          toast({ title: "Archivo guardado", variant: "info" });
        }
      } catch (error) {
        console.error(error);
        toast({ title: translate("editor.files.save-error"), variant: "error" });
      }
    } else {
      const blob = new Blob([source], { type: "text/plain" });
      const href = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.style.display = "none";
      a.href = href;
      a.download = filename;

      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(href);
    }
  }, [fileHandle, setFileHandle, setLastSavedProgram, translate]);

  return (
    <div
      data-testid="status-bar"
      className="flex flex-wrap items-center justify-between border-t border-stone-700 bg-gradient-to-r from-stone-800 to-stone-900 px-1 py-0.5 font-sans text-xs text-stone-300 shadow-inner 2xl:px-4"
    >
      {/* Sección izquierda - Nombre del archivo e iconos */}
      <div className="flex items-center gap-2 max-sm:gap-1">
        {/* Nombre del archivo */}
        {fileHandle && (
          <div className="flex items-center gap-2">
            <span className="font-medium text-white transition-colors">{fileHandle.name}</span>
            {unsavedChanges && <span className="size-2 rounded-full bg-orange-400" />}
          </div>
        )}

        {/* Separador */}
        {fileHandle && <div className="h-4 w-px bg-stone-600" />}

        {/* Iconos de archivo */}
        <div className="flex items-center">
          {/* Abrir un ejemplo o un archivo de la PC */}
          <ExamplesPopover onOpenExample={openExample} onOpenFile={openFileFromPC} />

          <Tooltip content={translate("editor.files.save")} position="top">
            <Button
              variant="ghost"
              size="sm"
              onClick={saveFile}
              disabled={!fileHandle || !unsavedChanges}
              className={clsx("hover-lift", !fileHandle && "max-sm:hidden")}
              aria-label={translate("editor.files.save")}
            >
              <span className="icon-[lucide--save] size-4" />
            </Button>
          </Tooltip>

          <Tooltip content={translate("editor.files.save-as")} position="top">
            <Button
              variant="ghost"
              size="sm"
              onClick={saveFileAs}
              className="hover-lift"
              aria-label={translate("editor.files.save-as")}
            >
              <span className="icon-[lucide--save-all] size-4" />
            </Button>
          </Tooltip>
        </div>
        <MissionsButton />
        <ShareButton />
      </div>

      {/* Sección derecha - Tamaño de fuente y Errores */}
      <div className="ml-auto flex items-center gap-1.5">
        {/* Tamaño de fuente del editor - rediseñado */}
        <Popover>
          <PopoverTrigger asChild>
            <button
              className="flex items-center justify-center rounded-lg p-1 text-stone-300 hover:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-mantis-500"
              aria-label="Ajustar tamaño de fuente del editor"
              title="Ajustar tamaño de fuente del editor"
              type="button"
            >
              <span className="icon-[lucide--pilcrow-square] size-5" />
            </button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="icon-[lucide--pilcrow-square] size-5 text-mantis-400" />
              <span className="text-sm font-medium text-white">Tamaño de fuente del editor</span>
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
          </PopoverContent>
        </Popover>
        {/* Indicador de errores: al hacer clic lleva a la primera línea con error */}
        <button
          type="button"
          data-testid="lint-errors"
          disabled={lintErrors === 0}
          onClick={() => {
            if (window.codemirror) goToFirstError(window.codemirror as unknown as EditorView);
          }}
          title={lintErrors > 0 ? "Ir a la primera línea con error" : undefined}
          className={clsx(
            "flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 font-medium transition-colors max-sm:gap-1 max-sm:px-1.5 max-sm:text-[11px]",
            lintErrors > 0
              ? "cursor-pointer border border-red-500/30 bg-red-500/20 text-red-300 hover:bg-red-500/30"
              : "border border-green-500/30 bg-green-500/20 text-green-300",
          )}
        >
          <div
            className={clsx("size-2 rounded-full", lintErrors > 0 ? "bg-red-400" : "bg-green-400")}
          />
          <span className="font-mono">
            {lintErrors > 0 ? `${lintErrors} error${lintErrors > 1 ? "es" : ""}` : "Sin errores"}
            {lintErrors > 0 && firstErrorLine > 0 && (
              <span className="max-2xl:hidden">{` · línea ${firstErrorLine}`}</span>
            )}
          </span>
        </button>
      </div>
    </div>
  );
}
