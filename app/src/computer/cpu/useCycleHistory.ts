import { useAtomValue } from "jotai";
import { useEffect } from "react";

import { isHaltExecutionAtom, simulationAtom } from "@/computer/simulation";
import { programModifiedAtom } from "@/editor/state";
import { store } from "@/lib/jotai";
import { toast } from "@/lib/toast";

import { animationSyncAtom, instructionCountAtom, liveStepAtom, messageHistoryAtom } from "./state";

function clearHistory() {
  store.set(messageHistoryAtom, []);
  store.set(liveStepAtom, null);
  store.set(animationSyncAtom, { canAnimate: true, pendingMessage: null });
}

/**
 * Historial de pasos del ciclo de instrucción, con su limpieza al reiniciar o
 * empezar otra ejecución. Lo usan el panel del diagrama y la vista paso a paso
 * del celular.
 */
export function useCycleHistory() {
  const messages = useAtomValue(messageHistoryAtom);
  const simulationStatus = useAtomValue(simulationAtom);
  const programModified = useAtomValue(programModifiedAtom);

  // Limpiar el historial cuando se detiene la simulación (salvo si terminó con HLT,
  // para que el alumno pueda revisar el último ciclo)
  useEffect(
    () =>
      store.sub(simulationAtom, () => {
        if (store.get(simulationAtom).type === "stopped" && !store.get(isHaltExecutionAtom)) {
          clearHistory();
        }
      }),
    [],
  );

  // Avisar si el programa en ejecución es modificado
  useEffect(() => {
    if (simulationStatus.type === "running" && programModified) {
      toast({
        title: "El programa ha sido modificado",
        description: "La ejecución se reiniciará desde el principio para aplicar los cambios.",
        variant: "info",
      });
    }
  }, [simulationStatus, programModified]);

  // Limpiar el historial al empezar una nueva ejecución (pero no al ejecutar HLT)
  useEffect(
    () =>
      store.sub(instructionCountAtom, () => {
        const isNewRun =
          store.get(instructionCountAtom) === 0 && store.get(simulationAtom).type === "running";
        if (isNewRun && !store.get(isHaltExecutionAtom)) {
          clearHistory();
          store.set(isHaltExecutionAtom, false);
        }
      }),
    [],
  );

  return messages;
}
