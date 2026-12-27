import { useAtomValue } from "jotai";
import { useCallback, useEffect, useState } from "react";
import { useKey } from "react-use";

import { messageHistoryAtom } from "@/computer/cpu/state";
import { stepBackPositionAtom, useSimulation } from "@/computer/simulation";
import { programModifiedAtom } from "@/editor/state";

type RunUntil = "cycle-change" | "end-of-phase" | "end-of-instruction" | "infinity";

/**
 * Acciones de ejecución (Ciclo, Fase, Instrucción, Final, Retroceder, Reiniciar)
 * y sus atajos de teclado. La usan la barra del encabezado (Controls) y la del
 * celular (RunBar): montar solo una a la vez, para que cada tecla actúe una vez.
 */
export function useRunControls() {
  const { status, dispatch } = useSimulation();

  // Nuevo estado para recordar el modo de ejecución activo
  const [activeRunMode, setActiveRunMode] = useState<null | RunUntil>(null);

  // Cuando la simulación se detiene, limpiar el modo activo
  useEffect(() => {
    if (status.type !== "running") {
      setActiveRunMode(null);
    }
  }, [status.type]);

  const runCycle = useCallback(() => {
    if (status.type === "running") return;
    setActiveRunMode("cycle-change");
    dispatch("cpu.run", "cycle-change");
  }, [status.type, dispatch]);
  useKey(
    ev => ev.key === "F7" && !ev.shiftKey,
    ev => {
      ev.preventDefault();
      runCycle();
    },
    undefined,
    [runCycle],
  );

  const runPhase = useCallback(() => {
    if (status.type === "running") return;
    setActiveRunMode("end-of-phase");
    dispatch("cpu.run", "end-of-phase");
  }, [status.type, dispatch]);
  useKey(
    "F6",
    ev => {
      ev.preventDefault();
      runPhase();
    },
    undefined,
    [runPhase],
  );

  const runInstruction = useCallback(() => {
    if (status.type === "running") return;
    setActiveRunMode("end-of-instruction");
    dispatch("cpu.run", "end-of-instruction");
  }, [status.type, dispatch]);
  useKey(
    "F8",
    ev => {
      ev.preventDefault();
      runInstruction();
    },
    undefined,
    [runInstruction],
  );

  const runInfinity = useCallback(() => {
    if (status.type === "running") return;
    setActiveRunMode("infinity");
    dispatch("cpu.run", "infinity");
  }, [status.type, dispatch]);
  useKey(
    "F4",
    ev => {
      ev.preventDefault();
      runInfinity();
    },
    undefined,
    [runInfinity],
  );

  // Retroceder un paso: volver a donde se detuvo la simulación la vez anterior
  const stepBackPosition = useAtomValue(stepBackPositionAtom);
  const programModified = useAtomValue(programModifiedAtom);
  const canStepBack = status.type !== "running" && stepBackPosition > 0 && !programModified;
  const stepBack = useCallback(() => {
    if (!canStepBack) return;
    dispatch("cpu.stepBack");
  }, [canStepBack, dispatch]);
  useKey(
    ev => ev.key === "F7" && ev.shiftKey,
    ev => {
      ev.preventDefault();
      stepBack();
    },
    undefined,
    [stepBack],
  );

  // El programa llegó a HLT y sus últimos pasos siguen a la vista. Si el alumno
  // ya cambió el programa, lo que sigue es ejecutar el nuevo.
  const hasSteps = useAtomValue(messageHistoryAtom).length > 0;
  const finished = status.type === "stopped" && hasSteps && !programModified;

  const handlePause = useCallback(() => {
    if (status.type === "running") {
      dispatch("cpu.stop", false); // pausar
    }
  }, [status.type, dispatch]);

  const handleReset = useCallback(() => {
    if (status.type !== "running") {
      dispatch("cpu.stop", true); // reset
    }
  }, [status.type, dispatch]);

  // Agregar tecla F9 para reset
  useKey(
    "F9",
    ev => {
      ev.preventDefault();
      handleReset();
    },
    undefined,
    [handleReset],
  );

  // Tecla Space solo para pausar cuando está corriendo y no estamos en un input/textarea
  useKey(
    " ",
    ev => {
      // Solo prevenir si no estamos en un elemento de entrada de texto
      const target = ev.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.contentEditable === "true"
      ) {
        return; // No interferir con la escritura
      }

      ev.preventDefault();
      if (status.type === "running") {
        handlePause();
      }
    },
    { event: "keydown" },
    [status.type, handlePause],
  );

  return {
    status,
    activeRunMode: status.type === "running" ? activeRunMode : null,
    canStepBack,
    canReset: status.type === "paused",
    finished,
    stepBack,
    runCycle,
    runPhase,
    runInstruction,
    runInfinity,
    handlePause,
    handleReset,
  };
}
