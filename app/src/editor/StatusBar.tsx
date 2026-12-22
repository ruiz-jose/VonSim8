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
import { useSettings } from "@/lib/settings";
import { inSyntax } from "@/lib/syntax";
import { toast } from "@/lib/toast";
import { MissionsButton } from "@/missions/MissionsPanel";

import { goToFirstError } from "./diagnostics";
import { ejemplos } from "./examples/examples";
import { gruposEjemplos, numeroEjemplo } from "./examples/groups";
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
    (ejemplo: (typeof ejemplos)[0]) => {
      if (unsavedChanges) {
        const discard = confirm(translate("editor.files.unsaved"));
        if (!discard) return;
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
      className="flex items-center justify-between border-t border-stone-700 bg-gradient-to-r from-stone-800 to-stone-900 px-4 py-0.5 font-sans text-xs text-stone-300 shadow-inner"
    >
      {/* Sección izquierda - Nombre del archivo e iconos */}
      <div className="flex items-center gap-4">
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
        <div className="flex items-center gap-2">
          {/* Popover para abrir archivo o ejemplo */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="hover-lift"
                aria-label={translate("editor.files.open")}
              >
                <span className="icon-[lucide--folder-open] size-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              className="w-[22rem] max-w-[calc(100vw-1rem)] border-stone-600/50 bg-stone-900/95 p-0 backdrop-blur-md"
            >
              <div className="flex flex-col">
                {/* Header */}
                <div className="border-b border-stone-700/50 bg-gradient-to-r from-stone-800 to-stone-900 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="icon-[lucide--folder-open] size-5 text-mantis-400" />
                    <span className="font-semibold text-white">Abrir Archivo</span>
                  </div>
                  <p className="mt-1 text-xs text-stone-400">
                    Selecciona un archivo de tu PC o un ejemplo
                  </p>
                </div>

                {/* Content */}
                <div className="space-y-3 p-3">
                  {/* Abrir desde PC */}
                  <Button
                    variant="default"
                    size="sm"
                    onClick={openFileFromPC}
                    className="h-auto w-full justify-start border-0 bg-gradient-to-r from-mantis-600 to-mantis-700 px-4 py-3 text-white shadow-sm transition-all duration-200 hover:from-mantis-500 hover:to-mantis-600"
                  >
                    <div className="flex w-full items-center gap-3">
                      <div className="rounded-lg bg-white/10 p-1.5">
                        <span className="icon-[lucide--laptop] size-5" />
                      </div>
                      <div className="flex-1 text-left">
                        <div className="font-medium">Abrir desde mi PC</div>
                        <div className="text-xs text-mantis-100/80">
                          Archivos .asm, .txt, .vonsim
                        </div>
                      </div>
                      <span className="icon-[lucide--arrow-right] size-4 text-mantis-200" />
                    </div>
                  </Button>

                  {/* Divider */}
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-stone-700/60" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-stone-900 px-2 font-medium tracking-wider text-stone-500">
                        o selecciona un ejemplo
                      </span>
                    </div>
                  </div>

                  {/* Ejemplos */}
                  <div className="space-y-1">
                    <div className="mb-2 flex items-center gap-2 px-1">
                      <span className="icon-[lucide--lightbulb] size-4 text-amber-400" />
                      <span className="text-sm font-medium text-amber-200">
                        Ejemplos de Programas
                      </span>
                    </div>
                    <div className="custom-scrollbar max-h-[min(24rem,55vh)] space-y-3 overflow-y-auto pr-1">
                      {gruposEjemplos.map(grupo => (
                        <section key={grupo.titulo} aria-label={grupo.titulo}>
                          <div className="sticky top-0 z-10 mb-1 flex items-start gap-2 rounded-md bg-stone-900 p-1 shadow-[0_6px_6px_-6px_rgb(0_0_0/0.4)]">
                            <span
                              className={`${grupo.icono} mt-0.5 size-3.5 shrink-0 text-amber-400`}
                              aria-hidden
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold uppercase tracking-wide text-amber-200">
                                {grupo.titulo}
                              </div>
                              <div className="text-[11px] leading-snug text-stone-400">
                                {grupo.temas}
                              </div>
                            </div>
                          </div>
                          <div className="grid gap-0.5">
                            {grupo.ejemplos.map(ejemplo => (
                              <button
                                key={ejemplo.filename}
                                type="button"
                                className="group flex w-full items-center rounded-lg border border-transparent p-2 text-left text-xs font-medium text-stone-300 transition-colors duration-200 hover:border-stone-600/30 hover:bg-stone-800/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
                                onClick={() => openExample(ejemplo)}
                              >
                                <div className="flex w-full items-center gap-3">
                                  <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-amber-500/30 bg-gradient-to-br from-amber-400/20 to-orange-500/20">
                                    <span className="text-xs font-bold text-amber-300">
                                      {numeroEjemplo.get(ejemplo.filename)}
                                    </span>
                                  </div>
                                  <div className="min-w-0 flex-1 text-left font-medium text-stone-200 transition-colors group-hover:text-white">
                                    {ejemplo.nombre}
                                  </div>
                                  <span className="icon-[lucide--chevron-right] size-4 shrink-0 text-stone-500 transition-colors group-hover:text-amber-400" />
                                </div>
                              </button>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t border-stone-700/50 bg-stone-800/30 px-4 py-2">
                  <p className="text-center text-xs text-stone-500">
                    Los ejemplos te ayudan a aprender la sintaxis de VonSim
                  </p>
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Tooltip content={translate("editor.files.save")} position="top">
            <Button
              variant="ghost"
              size="sm"
              onClick={saveFile}
              disabled={!fileHandle || !unsavedChanges}
              className="hover-lift"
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
      </div>

      {/* Sección derecha - Tamaño de fuente y Errores */}
      <div className="flex items-center gap-6">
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
            "flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium transition-colors",
            lintErrors > 0
              ? "cursor-pointer border border-red-500/30 bg-red-500/20 text-red-300 hover:bg-red-500/30"
              : "border border-green-500/30 bg-green-500/20 text-green-300",
          )}
        >
          <div
            className={clsx("size-2 rounded-full", lintErrors > 0 ? "bg-red-400" : "bg-green-400")}
          />
          <span className="font-mono">
            {lintErrors > 0
              ? `${lintErrors} error${lintErrors > 1 ? "es" : ""}${firstErrorLine ? ` · línea ${firstErrorLine}` : ""}`
              : "Sin errores"}
          </span>
        </button>
      </div>
    </div>
  );
}
