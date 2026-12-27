import clsx from "clsx";
import { useAtomValue } from "jotai";
import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { barButton } from "@/editor/bar-button";
import { useSyntax } from "@/lib/settings";
import { toast } from "@/lib/toast";
import { activeMissionIdAtom, currentCode, findMission } from "@/missions/state";

import { exampleOf } from "./content";
import { Dialog } from "./Dialog";
import { type Shared, sharedUrl, stripComments } from "./link";
import { makeQr, QrCode } from "./QrCode";

/** Desde este tamaño (versión del QR) ya cuesta leerlo desde el fondo del aula. */
const DENSE = 13;
/** Y desde este, también de cerca. */
const TOO_DENSE = 26;

/** Botón "Compartir" de la barra del editor. */
export function ShareButton() {
  const [program, setProgram] = useState<string | null>(null);
  const close = useCallback(() => setProgram(null), []);

  return (
    <>
      <button
        type="button"
        data-testid="share-button"
        onClick={() => setProgram(currentCode())}
        title="Compartir con un código QR o un enlace"
        className={barButton}
      >
        <span className="icon-[lucide--qr-code] size-4 shrink-0" aria-hidden />
        <span className="editor-bar-label">Compartir</span>
      </button>
      {program !== null && <ShareDialog program={program} onClose={close} />}
    </>
  );
}

export function ShareDialog({
  program,
  initial = "mission",
  onClose,
}: {
  program: string;
  /** Con una misión abierta: qué se ofrece primero, la consigna o la solución. */
  initial?: "mission" | "program";
  onClose: () => void;
}) {
  const syntax = useSyntax();
  const mission = findMission(useAtomValue(activeMissionIdAtom));
  const [what, setWhat] = useState<"mission" | "program">(mission ? initial : "program");
  // Al compartir un dibujo terminado, sin comentarios: el QR queda más fácil de leer
  const [comments, setComments] = useState(initial === "mission");

  const example = useMemo(() => exampleOf(program, syntax), [program, syntax]);
  const short = useMemo(() => stripComments(program), [program]);
  const sharesMission = mission !== null && what === "mission";
  const canStrip = !sharesMission && !example && short !== "" && short !== program.trim();
  const empty = !sharesMission && !program.trim();

  const { url, qr } = useMemo(() => {
    let shared: Shared;
    if (sharesMission) shared = { type: "mission", value: mission.id, syntax };
    else if (example) shared = { type: "example", value: example.filename, syntax };
    else shared = { type: "program", value: canStrip && !comments ? short : program, syntax };
    const url = sharedUrl(shared);
    return { url, qr: makeQr(url) };
  }, [sharesMission, mission, example, canStrip, comments, short, program, syntax]);

  const title = sharesMission
    ? `Misión: ${mission.title}`
    : example
      ? `Ejemplo: ${example.nombre}`
      : "El programa del editor";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Enlace copiado", description: "Pegalo en el grupo.", variant: "info" });
    } catch {
      toast({ title: "No se pudo copiar el enlace", variant: "error" });
    }
  };

  const send = async () => {
    try {
      await navigator.share({ title: "VonSim8", text: title, url });
    } catch {
      // Cerró el menú de compartir sin elegir nada
    }
  };

  return (
    <Dialog
      title="Compartir"
      icon="icon-[lucide--qr-code]"
      onClose={onClose}
      testId="share-dialog"
      className="max-w-md sm:w-auto sm:max-w-none"
    >
      <div className="flex min-h-0 flex-col gap-4 overflow-y-auto p-4 sm:flex-row sm:gap-6">
        {!empty && qr && (
          <QrCode
            qr={qr}
            className="mx-auto aspect-square w-full max-w-[min(100%,55vh)] shrink-0 rounded-lg sm:size-[min(72vh,56vw)] sm:max-w-none"
          />
        )}

        <div className="flex flex-col gap-3 text-sm sm:w-64">
          {mission && (
            <div role="group" aria-label="Qué compartir" className="grid grid-cols-2 gap-1">
              {(["mission", "program"] as const).map(option => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={what === option}
                  onClick={() => setWhat(option)}
                  className={clsx(
                    "min-h-10 rounded-lg px-2 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
                    what === option
                      ? "bg-stone-700 text-white"
                      : "bg-stone-800/60 text-stone-300 hover:bg-stone-800",
                  )}
                >
                  {option === "mission" ? "La misión" : "Mi programa"}
                </button>
              ))}
            </div>
          )}

          {empty ? (
            <p>El editor está vacío. Escribí un programa y volvé a tocar «Compartir».</p>
          ) : (
            <>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="mt-1 text-stone-300">
                  {qr
                    ? "Escanealo con la cámara del celular. Cada uno recibe su propia copia."
                    : "Es demasiado largo para un código QR. Copiá el enlace y mandalo por el grupo."}
                </p>
              </div>

              {canStrip && (
                <label className="flex min-h-10 cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={comments}
                    onChange={e => setComments(e.target.checked)}
                    className="size-5 accent-mantis-500"
                  />
                  Incluir los comentarios
                </label>
              )}

              {qr && qr.version >= DENSE && (
                <p className="text-amber-300" data-testid="share-dense">
                  {canStrip && comments
                    ? "El código tiene mucho detalle. Sin los comentarios se lee mejor desde lejos."
                    : qr.version >= TOO_DENSE
                      ? "El código tiene mucho detalle y puede costar leerlo. Conviene mandar el enlace."
                      : "El código tiene bastante detalle: hay que acercarse para leerlo."}
                </p>
              )}

              <Button variant="primary" onClick={copy}>
                <span className="icon-[lucide--copy] mr-2 size-4" />
                Copiar enlace
              </Button>
              {"share" in navigator && (
                <Button variant="outline" onClick={send} className="sm:hidden">
                  <span className="icon-[lucide--share-2] mr-2 size-4" />
                  Enviar
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Dialog>
  );
}
