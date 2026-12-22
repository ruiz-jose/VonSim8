import { StateEffect, Transaction } from "@codemirror/state";
import { convertSyntax, type Syntax } from "@vonsim/assembler";

import { store } from "@/lib/jotai";
import { settingsAtom } from "@/lib/settings";
import { convertSavedMissions } from "@/missions/state";

/** Avisa al editor que cambió la sintaxis, para que vuelva a revisar el programa. */
export const syntaxChanged = StateEffect.define<Syntax>();

/**
 * Última conversión del editor. Si el alumno vuelve a la sintaxis anterior sin
 * haber tocado nada, recupera su programa tal cual (con sus espacios).
 */
let last: { before: string; after: string } | null = null;

/** Cambia la sintaxis del simulador y convierte el programa abierto y las misiones guardadas. */
export function changeSyntax(to: Syntax) {
  if (store.get(settingsAtom).syntax === to) return;
  store.set(settingsAtom, prev => ({ ...prev, syntax: to }));
  convertSavedMissions(to);

  const view = window.codemirror;
  if (!view) return;
  const before = view.state.doc.toString();
  const after = last?.after === before ? last.before : convertSyntax(before, to);
  last = { before, after };
  view.dispatch({
    changes: before === after ? undefined : { from: 0, to: before.length, insert: after },
    effects: syntaxChanged.of(to),
    // Deshacer no debe volver a la otra sintaxis
    annotations: Transaction.addToHistory.of(false),
  });
}
