import { EditorView } from "@codemirror/view";

import { ToastAction } from "@/components/ui/Toast";
import { isPhone } from "@/hooks/usePhone";
import { translate } from "@/lib/i18n";
import { MOBILE_TAB_EVENT } from "@/lib/mobile-tab";
import { getSettings } from "@/lib/settings";
import { toast } from "@/lib/toast";

import { buildDiagnostics, type LintableError } from "./diagnostics";

/**
 * Lleva al editor, a la posición del error. En el celular el editor puede estar
 * en otra pestaña: se la abre y se espera a que esté montado.
 */
function goToError(position: number, attempts = 40) {
  if (attempts === 40) {
    window.dispatchEvent(new CustomEvent(MOBILE_TAB_EVENT, { detail: { tab: "editor" } }));
  }
  const view = window.codemirror as unknown as EditorView | null;
  if (!view?.dom.isConnected || view.dom.offsetParent === null) {
    if (attempts > 0) window.setTimeout(() => goToError(position, attempts - 1), 50);
    return;
  }
  const anchor = Math.min(position, view.state.doc.length);
  view.dispatch({
    selection: { anchor },
    effects: EditorView.scrollIntoView(anchor, { y: "center" }),
  });
  // En el celular el foco abriría el teclado y taparía el mensaje del error
  if (!isPhone()) view.focus();
}

/**
 * Avisa que el programa no se puede ejecutar: en qué línea está el primer
 * error, por qué, y un botón para ir ahí. Devuelve el texto del aviso.
 */
export function showAssembleError(errors: LintableError[], code: string): string {
  const { language } = getSettings();
  const first = buildDiagnostics(errors, code, language).at(0);
  if (!first) {
    const message = translate(language, "messages.assemble-error");
    toast({ title: message, variant: "error" });
    return message;
  }

  const title = translate(language, "messages.assemble-error-line", first.line);
  const goToLine = translate(language, "messages.go-to-line");
  toast({
    title,
    description: <span className="whitespace-pre-line">{first.message}</span>,
    variant: "error",
    duration: 10_000,
    action: (
      <ToastAction altText={goToLine} className="max-sm:h-11" onClick={() => goToError(first.from)}>
        {goToLine}
      </ToastAction>
    ),
  });
  return `${title}: ${first.message}`;
}
