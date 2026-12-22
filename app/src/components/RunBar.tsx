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
 * principal; mientras algo corre, ese botón pausa.
 */
export function RunBar() {
  const translate = useTranslate();
  const run = useRunControls();
  const running = run.status.type === "running";

  return (
    <div
      data-testid="controls"
      className="grid grid-cols-4 gap-2 border-t border-stone-700 bg-stone-900 px-2 pt-2"
    >
      <button
        type="button"
        data-testid="step-back-button"
        onClick={run.stepBack}
        disabled={!run.canStepBack}
        aria-label={translate("control.action.step-back-hint")}
        className="flex h-12 items-center justify-center gap-1.5 rounded-xl border border-stone-600 text-sm font-semibold text-stone-100 active:bg-stone-700 disabled:opacity-40"
      >
        <FontAwesomeIcon icon={faStepBackward} className="text-sky-400" />
        {translate("control.action.previous-step")}
      </button>
      <button
        type="button"
        data-testid="cycle-button"
        onClick={running ? run.handlePause : run.runCycle}
        className={clsx(
          "col-span-3 flex h-12 items-center justify-center gap-2 rounded-xl text-base font-bold",
          // Colores fijos en los dos temas, con contraste AA
          running ? "bg-amber-400 text-[#1c1917]" : "text-[#ffffff]",
        )}
        style={running ? undefined : { background: "#3b7a2a" }}
      >
        <FontAwesomeIcon icon={running ? faPause : faPlay} />
        {translate(running ? "control.action.pause" : "control.action.next-step")}
      </button>

      <SmallButton
        testId="phase-button"
        icon={faForward}
        label={translate("control.action.run.end-of-phase")}
        disabled={running}
        onClick={run.runPhase}
      />
      <SmallButton
        testId="new-button"
        icon={faStepForward}
        label={translate("control.action.run.end-of-instruction")}
        disabled={running}
        onClick={run.runInstruction}
      />
      <SmallButton
        testId="open-button"
        icon={faInfinity}
        label={translate("control.action.run.infinity")}
        disabled={running}
        onClick={run.runInfinity}
      />
      <SmallButton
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
  danger = false,
}: {
  testId: string;
  icon: IconDefinition;
  label: string;
  disabled: boolean;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      disabled={disabled}
      onClick={onClick}
      className="flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-stone-100 active:bg-stone-700 disabled:opacity-40"
    >
      <FontAwesomeIcon icon={icon} className={danger ? "text-red-400" : "text-mantis-400"} />
      {label}
    </button>
  );
}
