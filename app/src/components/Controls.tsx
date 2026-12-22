import {
  faForward,
  faInfinity,
  faPlay,
  faRedo,
  faStepBackward,
  faStepForward,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useEffect, useState } from "react";

import { useTranslate } from "@/lib/i18n";

import { RunButton } from "./RunButton";
import { useRunControls } from "./useRunControls";

export function Controls({ className }: { className?: string }) {
  const translate = useTranslate();
  const {
    status,
    activeRunMode,
    canStepBack,
    canReset,
    stepBack,
    runCycle,
    runPhase,
    runInstruction,
    runInfinity,
    handlePause,
    handleReset,
  } = useRunControls();

  // Detectar diferentes tamaños de pantalla para mejor responsividad
  const [screenSize, setScreenSize] = useState<"mobile" | "compact" | "tablet" | "desktop">(
    "desktop",
  );

  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      if (width <= 480) {
        setScreenSize("mobile");
      } else if (width <= 768) {
        setScreenSize("compact");
      } else if (width <= 1024) {
        setScreenSize("tablet");
      } else {
        setScreenSize("desktop");
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Determinar si mostrar texto y atajos según el tamaño de pantalla
  const showText = screenSize === "desktop" || screenSize === "tablet";
  const showShortcuts = screenSize === "desktop";
  const common = {
    disabled: status.type === "running",
    compact: screenSize === "mobile",
    showText,
    showShortcuts,
    pauseLabel: translate("control.action.pause"),
    onPause: handlePause,
  };

  return (
    <div
      data-testid="controls"
      className={clsx(
        // Ajustar padding según el tamaño de pantalla
        "flex items-center justify-center gap-4 rounded-xl border border-stone-700 bg-stone-900/80 shadow-lg",
        screenSize === "mobile"
          ? "gap-2 px-2 py-0.5"
          : screenSize === "compact"
            ? "gap-3 px-2 py-1"
            : "gap-4 px-3 py-1",
        className,
      )}
    >
      <button
        data-testid="step-back-button"
        onClick={stepBack}
        disabled={!canStepBack}
        title={translate("control.action.step-back-hint")}
        aria-label={translate("control.action.step-back-hint")}
        className={clsx(
          "group relative flex flex-col items-center rounded-lg transition hover:bg-sky-600/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 disabled:opacity-50",
          screenSize === "mobile" ? "px-1 py-0.5" : "px-1.5 py-0.5",
        )}
      >
        <span className="flex items-center justify-center">
          <FontAwesomeIcon
            icon={faStepBackward}
            size="lg"
            className="text-sky-400 transition group-hover:scale-110"
          />
          {showShortcuts && (
            <span className="pointer-events-none ml-1 font-mono text-[10px] text-stone-300">
              ⇧F7
            </span>
          )}
        </span>
        {showText && (
          <span className="mt-0.5 text-xs">{translate("control.action.step-back")}</span>
        )}
      </button>
      <RunButton
        testId="cycle-button"
        icon={faPlay}
        label={translate("control.action.run.cycle-change")}
        shortcut="F7"
        isActive={activeRunMode === "cycle-change"}
        {...common}
        onRun={runCycle}
      />
      <RunButton
        testId="phase-button"
        icon={faForward}
        label={translate("control.action.run.end-of-phase")}
        title={translate("control.action.run.end-of-phase-hint")}
        shortcut="F6"
        isActive={activeRunMode === "end-of-phase"}
        {...common}
        onRun={runPhase}
      />
      <RunButton
        testId="new-button"
        icon={faStepForward}
        label={translate("control.action.run.end-of-instruction")}
        shortcut="F8"
        isActive={activeRunMode === "end-of-instruction"}
        {...common}
        onRun={runInstruction}
      />
      <RunButton
        testId="open-button"
        icon={faInfinity}
        label={translate("control.action.run.infinity")}
        shortcut="F4"
        isActive={activeRunMode === "infinity"}
        {...common}
        onRun={runInfinity}
      />
      {/* Botón reset/reiniciar (no cambia a pausa) */}
      <button
        data-testid="assemble-button"
        onClick={handleReset}
        disabled={!canReset}
        title={translate("control.action.reset")}
        className={clsx(
          "group relative flex flex-col items-center rounded-lg transition hover:bg-red-600/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-300 disabled:opacity-50",
          screenSize === "mobile" ? "px-1 py-0.5" : "px-1.5 py-0.5",
        )}
      >
        <span className="flex items-center justify-center">
          <FontAwesomeIcon
            icon={faRedo}
            size="lg"
            className="text-red-400 transition group-hover:scale-110"
          />
          {showShortcuts && (
            <span className="pointer-events-none ml-1 font-mono text-[10px] text-stone-300">
              F9
            </span>
          )}
        </span>
        {showText && <span className="mt-0.5 text-xs">{translate("control.action.reset")}</span>}
      </button>
    </div>
  );
}
