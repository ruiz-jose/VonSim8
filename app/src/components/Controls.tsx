import {
  faForward,
  faInfinity,
  faPlay,
  faRedo,
  faStepBackward,
  faStepForward,
} from "@fortawesome/free-solid-svg-icons";
import clsx from "clsx";

import { useTranslate } from "@/lib/i18n";

import { ControlButton, RunButton } from "./RunButton";
import { useRunControls } from "./useRunControls";

const Separator = () => <span className="mx-0.5 h-7 w-px shrink-0 bg-stone-700" />;

/**
 * Barra de ejecución del encabezado, en el orden en que se usa: volver, avanzar
 * (de lo más chico a lo más grande) y empezar de nuevo. "Ciclo" es la acción
 * principal, igual que en la barra del celular (RunBar).
 */
export function Controls({ className }: { className?: string }) {
  const translate = useTranslate();
  const run = useRunControls();
  const common = {
    disabled: run.status.type === "running",
    pauseLabel: translate("control.action.pause"),
    pauseShortcut: translate("control.action.space-key"),
    onPause: run.handlePause,
  };

  return (
    <div
      data-testid="controls"
      className={clsx(
        "flex items-center gap-0.5 rounded-xl border border-stone-700 bg-stone-900 p-1",
        className,
      )}
    >
      <ControlButton
        testId="step-back-button"
        icon={faStepBackward}
        label={translate("control.action.step-back")}
        title={translate("control.action.step-back-hint")}
        shortcut="⇧F7"
        tone="back"
        disabled={!run.canStepBack}
        onClick={run.stepBack}
      />
      <Separator />
      <RunButton
        testId="cycle-button"
        icon={faPlay}
        label={translate("control.action.run.cycle-change")}
        title={translate("control.action.run.cycle-change-hint")}
        shortcut="F7"
        primary
        isActive={run.activeRunMode === "cycle-change"}
        {...common}
        onRun={run.runCycle}
      />
      <RunButton
        testId="phase-button"
        icon={faForward}
        label={translate("control.action.run.end-of-phase")}
        title={translate("control.action.run.end-of-phase-hint")}
        shortcut="F6"
        isActive={run.activeRunMode === "end-of-phase"}
        {...common}
        onRun={run.runPhase}
      />
      <RunButton
        testId="new-button"
        icon={faStepForward}
        label={translate("control.action.run.end-of-instruction")}
        title={translate("control.action.run.end-of-instruction-hint")}
        shortcut="F8"
        isActive={run.activeRunMode === "end-of-instruction"}
        {...common}
        onRun={run.runInstruction}
      />
      <RunButton
        testId="open-button"
        icon={faInfinity}
        label={translate("control.action.run.infinity")}
        title={translate("control.action.run.infinity-hint")}
        shortcut="F4"
        isActive={run.activeRunMode === "infinity"}
        {...common}
        onRun={run.runInfinity}
      />
      <Separator />
      <ControlButton
        testId="assemble-button"
        icon={faRedo}
        label={translate("control.action.reset")}
        title={translate("control.action.reset-hint")}
        shortcut="F9"
        tone="reset"
        disabled={!run.canReset}
        onClick={run.handleReset}
      />
    </div>
  );
}
