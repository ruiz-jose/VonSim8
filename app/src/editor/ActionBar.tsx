import clsx from "clsx";
import { useAtom, useSetAtom } from "jotai";
import { useCallback, useEffect, useState } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import { joinSpanish } from "@/computer/simple-view";
import { showDevicesForProgram } from "@/computer/simulation";
import { PathButton } from "@/learning/path/PathButton";
import { programOpened } from "@/learning/path/state";
import { useTranslate } from "@/lib/i18n";
import { inSyntax } from "@/lib/syntax";
import { toast } from "@/lib/toast";
import { currentCode } from "@/missions/state";
import { ShareButton, ShareDialog } from "@/share/ShareButton";

import { barButton } from "./bar-button";
import { ExamplesPopover } from "./examples/ExamplesPopover";
import type { Ejemplo } from "./examples/groups";
import {
  EditorIndicators,
  fileHandleAtom,
  FontSizeSlider,
  lastSavedProgramAtom,
  useUnsavedChanges,
} from "./StatusBar";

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

/** Cerrar la ventana de archivos sin elegir nada no es un error. */
const isCancel = (error: unknown) => error instanceof DOMException && error.name === "AbortError";

const supportsNativeFileSystem = "showSaveFilePicker" in window;

/** Abrir, guardar y saber si hay cambios sin guardar. */
function useProgramFile() {
  const translate = useTranslate();
  const [fileHandle, setFileHandle] = useAtom(fileHandleAtom);
  const setLastSavedProgram = useSetAtom(lastSavedProgramAtom);
  const unsavedChanges = useUnsavedChanges();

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
        programOpened(null);
        window.codemirror!.dispatch({
          changes: { from: 0, to: window.codemirror!.state.doc.length, insert: source },
        });
      }
    } catch (error) {
      if (isCancel(error)) return;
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
      programOpened(null);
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
        if (isCancel(error)) return;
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

  // Atajos: Ctrl+O abre, Ctrl+S guarda (o "guardar como" si no hay archivo) y Ctrl+Shift+S
  // guarda como. En Mac, con Cmd.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const isOpen = key === "o" && !event.shiftKey;
      if (!isOpen && key !== "s") return;
      // Que el navegador no abra ni guarde la página
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat) return;
      if (isOpen) void openFileFromPC();
      else if (fileHandle && !event.shiftKey) void saveFile();
      else void saveFileAs();
    };
    // En la fase de captura, antes que los atajos del editor
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [fileHandle, openFileFromPC, saveFile, saveFileAs]);

  return { fileHandle, unsavedChanges, openFileFromPC, openExample, saveFile, saveFileAs };
}

/**
 * Barra de acciones del editor. En la computadora va arriba, con el nombre de
 * cada botón; en el celular (`compact`) va abajo, con lo principal, un menú «Más» y
 * la cantidad de errores.
 */
export function ActionBar({ compact = false }: { compact?: boolean }) {
  const translate = useTranslate();
  const { fileHandle, unsavedChanges, openFileFromPC, openExample, saveFile, saveFileAs } =
    useProgramFile();

  return (
    <div
      data-testid="action-bar"
      className={clsx(
        "flex shrink-0 items-center border-stone-700 bg-stone-800 p-1.5 font-sans",
        compact ? "gap-0.5 border-t" : "editor-bar gap-1.5 border-b",
      )}
    >
      <ExamplesPopover onOpenExample={openExample} onOpenFile={openFileFromPC} />
      <PathButton />

      {compact ? (
        <>
          <MoreMenu onSave={fileHandle && unsavedChanges ? saveFile : null} onSaveAs={saveFileAs} />
          <EditorIndicators compact />
        </>
      ) : (
        <>
          {fileHandle ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={barButton} title={translate("editor.files.save")}>
                  <span className="icon-[lucide--save] size-4 shrink-0" aria-hidden />
                  <span className="editor-bar-label">{translate("editor.files.save")}</span>
                  {unsavedChanges && (
                    <span className="size-2 rounded-full bg-orange-400" aria-hidden />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem disabled={!unsavedChanges} onClick={saveFile}>
                  <span className="icon-[lucide--save] mr-2 size-4" />
                  {translate("editor.files.save")}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={saveFileAs}>
                  <span className="icon-[lucide--save-all] mr-2 size-4" />
                  {translate("editor.files.save-as")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              type="button"
              onClick={saveFileAs}
              className={barButton}
              title="Guardar el programa en un archivo"
            >
              <span className="icon-[lucide--save] size-4 shrink-0" aria-hidden />
              <span className="editor-bar-label">{translate("editor.files.save")}</span>
            </button>
          )}

          <ShareButton />
        </>
      )}
    </div>
  );
}

/** Menú «Más» del celular: lo que se usa de vez en cuando, con su nombre completo. */
function MoreMenu({
  onSave,
  onSaveAs,
}: {
  /** Guardar en el archivo abierto; null si no hay ninguno o no cambió nada. */
  onSave: (() => void) | null;
  onSaveAs: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const closeShare = useCallback(() => setSharing(null), []);
  const item =
    "flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-medium text-stone-100 hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-500";

  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button type="button" data-testid="more-button" className={barButton}>
            <span className="icon-[lucide--ellipsis] size-4 shrink-0" aria-hidden />
            Más
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          collisionPadding={8}
          aria-label="Más opciones del programa"
          className="rounded-xl p-1.5 font-sans"
        >
          <button
            type="button"
            data-testid="share-button"
            className={item}
            onClick={() => {
              setOpen(false);
              setSharing(currentCode());
            }}
          >
            <span className="icon-[lucide--qr-code] size-5 shrink-0 text-mantis-400" aria-hidden />
            Compartir con un código QR
          </button>
          {onSave && (
            <button
              type="button"
              className={item}
              onClick={() => {
                setOpen(false);
                onSave();
              }}
            >
              <span className="icon-[lucide--save] size-5 shrink-0 text-mantis-400" aria-hidden />
              Guardar los cambios
            </button>
          )}
          <button
            type="button"
            className={item}
            onClick={() => {
              setOpen(false);
              onSaveAs();
            }}
          >
            <span className="icon-[lucide--save] size-5 shrink-0 text-mantis-400" aria-hidden />
            Guardar en un archivo
          </button>
          <div className="mt-1 border-t border-stone-700 px-3 pb-2 pt-3">
            <FontSizeSlider />
          </div>
        </PopoverContent>
      </Popover>
      {sharing !== null && <ShareDialog program={sharing} onClose={closeShare} />}
    </>
  );
}
