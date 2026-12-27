import { atom, useAtom, useSetAtom } from "jotai";
import { useCallback } from "react";

import { useSyntax } from "@/lib/settings";
import { currentCode } from "@/missions/state";

import { TraceDialog } from "./TraceDialog";

/** Programa del que se está completando la tabla, o null si está cerrada. */
const traceSourceAtom = atom(null as string | null);

/** Abre la tabla de seguimiento del programa que está en el editor. */
export function TraceButton({
  className,
  children,
}: React.PropsWithChildren<{ className?: string }>) {
  const setSource = useSetAtom(traceSourceAtom);
  return (
    <button
      type="button"
      data-testid="trace-button"
      onClick={() => setSource(currentCode())}
      title="Tabla de seguimiento: anotá cuánto valen IP, MAR, MBR e IR en cada paso"
      className={className}
    >
      {children}
    </button>
  );
}

/**
 * La tabla que abre TraceButton. Va en la raíz de la app, para que no se cierre
 * al girar el celular ni le pasen los gestos al diagrama.
 */
export function TraceHost() {
  const [source, setSource] = useAtom(traceSourceAtom);
  const close = useCallback(() => setSource(null), [setSource]);
  const syntax = useSyntax();
  return source === null ? null : <TraceDialog source={source} syntax={syntax} onClose={close} />;
}
