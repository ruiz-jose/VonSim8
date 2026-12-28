import { faGraduationCap } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { memo, useCallback } from "react";

import { Controls } from "@/components/Controls";
import { firstStepsOpenAtom } from "@/components/FirstStepsTour";
import { Logo } from "@/components/Logo";
import { settingsOpenAtom } from "@/components/Settings";
import { ThemeToggle } from "@/components/ThemeToggle";
import { IconButton } from "@/components/ui/Button";
import { Tooltip } from "@/components/ui/Tooltip";
import { type PhaseLabel, phaseOfCpu } from "@/computer/cpu/cycle-phase";
import { cycleAtom } from "@/computer/cpu/state";
import { useSimulation } from "@/computer/simulation";
import { usePhone } from "@/hooks/usePhone";
import { LearningCenter } from "@/learning/LearningCenter";
import { learningOpenAtom, learningViewAtom } from "@/learning/state";
import { useTranslate } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

type Status = ReturnType<typeof useSimulation>["status"]["type"];

// Hook personalizado para manejar el tour
const useTourControl = () => {
  const [, setFirstStepsOpen] = useAtom(firstStepsOpenAtom);

  const handleShowFirstSteps = useCallback(() => {
    setFirstStepsOpen(true);
  }, [setFirstStepsOpen]);

  const handleShowTour = useCallback(() => {
    setFirstStepsOpen(false);
    // Usar la función global startWelcomeTour si está disponible
    if ((window as any).startWelcomeTour) {
      (window as any).startWelcomeTour();
    } else {
      // Fallback: recargar la página si la función no está disponible
      localStorage.removeItem("vonsim8-tour-completed");
      window.location.reload();
    }
  }, [setFirstStepsOpen]);

  return { handleShowTour, handleShowFirstSteps };
};

const STATUS_COLORS = {
  running: { text: "text-mantis-300", dot: "bg-mantis-400 animate-pulse" },
  paused: { text: "text-amber-300", dot: "bg-amber-400" },
  stopped: { text: "text-stone-300", dot: "bg-stone-400" },
};

/** Estado de la simulación y, mientras corre, la fase del ciclo de instrucción. */
const SimulationStatus = memo(({ status, showPhase }: { status: Status; showPhase: boolean }) => {
  const translate = useTranslate();
  const cycle = useAtomValue(cycleAtom);
  const [settings] = useSettings();
  const colors = STATUS_COLORS[status];

  let phase: PhaseLabel | null = null;
  // Sin animaciones las fases pasan demasiado rápido para leerlas
  if (showPhase && settings.animations && status === "running") {
    phase = phaseOfCpu(cycle?.phase);
  }

  return (
    <div className="min-w-0 leading-tight" data-testid="simulation-status">
      <div
        role="status"
        aria-live="polite"
        title={translate(`control.status.${status}`)}
        className={clsx("flex items-center gap-2 text-sm font-semibold", colors.text)}
      >
        <span className={clsx("size-2.5 shrink-0 rounded-full", colors.dot)} aria-hidden="true" />
        {/* En tablets verticales no entra el texto: queda para lectores de pantalla */}
        <span className="sm:max-lg:sr-only">{translate(`control.status.${status}`)}</span>
      </div>
      {phase && (
        <div className="mt-0.5 hidden truncate pl-[18px] text-xs text-stone-300 lg:block">
          {phase.phase}
          {phase.detail && <span className="max-2xl:hidden"> · {phase.detail}</span>}
        </div>
      )}
    </div>
  );
});

SimulationStatus.displayName = "SimulationStatus";

/**
 * Abre «Aprender» (los temas, el buscador y la ayuda). Es el único
 * botón de ayuda y se ve en todos los tamaños de pantalla, en el celular con su nombre.
 */
const LearningButton = memo(({ onToggle, open }: { onToggle: () => void; open: boolean }) => {
  const translate = useTranslate();
  const isPhone = usePhone() !== null;
  return (
    <button
      type="button"
      onClick={onToggle}
      title={translate("control.learn-hint")}
      aria-label={translate("control.learn-hint")}
      aria-expanded={open}
      className={clsx(
        "flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-mantis-300 xl:px-3",
        open ? "bg-stone-700 text-white" : "text-stone-100 hover:bg-stone-800",
      )}
      data-testid="educational-button"
    >
      <FontAwesomeIcon icon={faGraduationCap} className="size-5 text-mantis-400" />
      <span className={clsx(!isPhone && "hidden xl:inline")}>{translate("control.learn")}</span>
    </button>
  );
});

LearningButton.displayName = "LearningButton";

export const Header = memo(() => {
  const translate = useTranslate();
  const [settingsOpen, setSettingsOpen] = useAtom(settingsOpenAtom);
  const [educationalOpen, setEducationalOpen] = useAtom(learningOpenAtom);
  const setLearningView = useSetAtom(learningViewAtom);
  const status = useSimulation().status.type;
  const { handleShowTour, handleShowFirstSteps } = useTourControl();
  // En el celular los controles van abajo (RunBar, en App) y la configuración es una pestaña
  const isPhone = usePhone() !== null;

  const handleToggleSettings = useCallback(() => {
    setSettingsOpen(prev => !prev);
  }, [setSettingsOpen]);

  const handleToggleEducational = useCallback(() => {
    setLearningView({ screen: "path" });
    setEducationalOpen(prev => !prev);
  }, [setEducationalOpen, setLearningView]);

  return (
    <>
      <header
        className={clsx(
          "items-center gap-3 bg-black px-3 py-2 text-sm text-white",
          // Los costados se reparten el resto por igual, para que los controles queden al centro
          isPhone ? "flex justify-between" : "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]",
        )}
        data-testid="header"
      >
        <div className="flex min-w-0 items-center gap-3 lg:gap-5">
          <div className="flex shrink-0 select-none items-center gap-2.5">
            <Logo running={status === "running"} className="size-10" />
            <h1 className="text-xl font-bold leading-none tracking-tight max-[359px]:sr-only sm:max-lg:sr-only">
              Von<span className="text-mantis-400">Sim</span>8
            </h1>
          </div>
          <span className="h-7 w-px shrink-0 bg-stone-700 max-lg:hidden" aria-hidden="true" />
          <SimulationStatus status={status} showPhase={!isPhone} />
        </div>

        {!isPhone && <Controls />}

        <div className="flex shrink-0 items-center justify-end gap-1">
          <LearningButton onToggle={handleToggleEducational} open={educationalOpen} />
          {/* En el celular, el modo claro está en Configuración */}
          {!isPhone && <ThemeToggle />}
          {!isPhone && (
            <Tooltip content={translate("settings.title")} position="bottom">
              <IconButton
                icon={<span className="icon-[lucide--settings] block size-5" />}
                onClick={handleToggleSettings}
                variant={settingsOpen ? "secondary" : "ghost"}
                size="md"
                aria-label={translate("settings.title")}
                data-testid="settings-button"
              />
            </Tooltip>
          )}
        </div>
      </header>

      {/* Aprender: los temas, el buscador y la ayuda (también se abre desde «Mi camino») */}
      <LearningCenter onShowFirstSteps={handleShowFirstSteps} onShowTour={handleShowTour} />
    </>
  );
});

Header.displayName = "Header";
