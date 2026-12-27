import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import {
  faForward,
  faInfinity,
  faPause,
  faPlay,
  faRedo,
  faStepBackward,
  faStepForward,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";

import { useTranslate } from "@/lib/i18n";

import { useRunControls } from "./useRunControls";

/**
 * Barra de ejecución del celular: las mismas acciones que la del encabezado,
 * abajo, al alcance del pulgar, y con su nombre. Avanzar un ciclo es la acción
 * principal; mientras algo corre, ese botón pausa, y cuando el programa terminó
 * vuelve al principio (seguir avanzando lo reiniciaría sin avisar). Con el celular acostado es
 * una columna a la derecha del diagrama.
 */
export function RunBar({ landscape = false }: { landscape?: boolean }) {
  const translate = useTranslate();
  const run = useRunControls();
  const running = run.status.type === "running";

  return (
    <div
      data-testid="controls"
      className={clsx(
        "grid bg-stone-900",
        landscape
          ? "w-[138px] shrink-0 grid-cols-2 grid-rows-[minmax(0,1fr)_repeat(3,auto)] gap-1 border-l border-stone-700 p-1.5"
          : "grid-cols-4 gap-2 border-t border-stone-700 px-2 pt-2",
      )}
    >
      <button
        type="button"
        data-testid="step-back-button"
        onClick={run.stepBack}
        disabled={!run.canStepBack}
        aria-label={translate("control.action.step-back-hint")}
        className={clsx(
          "flex items-center justify-center gap-1.5 rounded-xl border border-stone-600 text-sm font-semibold text-stone-100 active:bg-stone-700 disabled:opacity-40",
          landscape ? "order-1 col-span-2 h-11" : "h-12",
        )}
      >
        <FontAwesomeIcon icon={faStepBackward} className="text-sky-400" />
        {translate("control.action.previous-step")}
      </button>
      <button
        type="button"
        data-testid="cycle-button"
        onClick={running ? run.handlePause : run.finished ? run.handleReset : run.runCycle}
        className={clsx(
          "flex items-center justify-center gap-2 rounded-xl text-base font-bold",
          landscape ? "col-span-2 min-h-14 flex-col px-1 leading-tight" : "col-span-3 h-12",
          // Colores fijos en los dos temas, con contraste AA
          running ? "bg-[#fbbf24] text-[#1c1917]" : "text-[#ffffff]",
        )}
        style={running ? undefined : { background: "#3b7a2a" }}
      >
        <FontAwesomeIcon icon={running ? faPause : run.finished ? faRedo : faPlay} />
        {translate(
          running
            ? "control.action.pause"
            : run.finished
              ? "control.action.start-over"
              : "control.action.next-step",
        )}
      </button>

      <SmallButton
        landscape={landscape}
        testId="phase-button"
        icon={faForward}
        label={translate("control.action.run.end-of-phase")}
        disabled={running || run.finished}
        onClick={run.runPhase}
      />
      <SmallButton
        landscape={landscape}
        testId="new-button"
        icon={faStepForward}
        label={translate("control.action.run.end-of-instruction")}
        disabled={running || run.finished}
        onClick={run.runInstruction}
      />
      <SmallButton
        landscape={landscape}
        testId="open-button"
        icon={faInfinity}
        label={translate("control.action.run.infinity")}
        disabled={running || run.finished}
        onClick={run.runInfinity}
      />
      <SmallButton
        landscape={landscape}
        testId="assemble-button"
        icon={faRedo}
        label={translate("control.action.reset")}
        disabled={!run.canReset}
        onClick={run.handleReset}
        danger
      />
    </div>
  );
}

function SmallButton({
  testId,
  icon,
  label,
  disabled,
  onClick,
  landscape,
  danger = false,
}: {
  testId: string;
  icon: IconDefinition;
  label: string;
  disabled: boolean;
  onClick: () => void;
  landscape: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        "flex h-11 min-w-0 items-center justify-center rounded-xl font-semibold text-stone-100 active:bg-stone-700 disabled:opacity-40",
        landscape ? "order-2 flex-col gap-0.5 text-[10px]" : "gap-1.5 text-xs",
      )}
    >
      <FontAwesomeIcon icon={icon} className={danger ? "text-red-400" : "text-mantis-400"} />
      {label}
    </button>
  );
}
