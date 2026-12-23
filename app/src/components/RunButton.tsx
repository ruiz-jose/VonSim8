import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { faPause } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";

type ControlButtonProps = {
  testId: string;
  icon: IconDefinition;
  label: string;
  /** Texto del tooltip; por defecto, el mismo que la etiqueta. */
  title?: string;
  shortcut: string;
  tone?: "primary" | "run" | "back" | "reset" | "pause";
  /** Otro texto que el botón puede mostrar: reserva su lugar para que la barra no se mueva. */
  alternateLabel?: string;
  disabled?: boolean;
  onClick: () => void;
};

const TONES = {
  // Colores fijos en los dos temas, con contraste AA
  primary: {
    button: "bg-[#3b7a2a] text-[#ffffff] hover:bg-[#2f6621] focus-visible:outline-mantis-300",
    icon: "",
    key: "text-[#ffffff]",
  },
  pause: {
    button: "bg-[#fbbf24] text-[#1c1917] hover:bg-[#fcd34d] focus-visible:outline-amber-300",
    icon: "",
    key: "text-[#1c1917]",
  },
  run: {
    button: "text-stone-100 hover:bg-stone-700 focus-visible:outline-mantis-300",
    icon: "text-mantis-400",
    key: "text-stone-400",
  },
  back: {
    button: "text-stone-100 hover:bg-stone-700 focus-visible:outline-sky-300",
    icon: "text-sky-400",
    key: "text-stone-400",
  },
  reset: {
    button: "text-stone-100 hover:bg-stone-700 focus-visible:outline-red-300",
    icon: "text-red-400",
    key: "text-stone-400",
  },
};

/**
 * Botón de la barra de ejecución: ícono y nombre, y en pantallas anchas también
 * su tecla. En las angostas queda solo el ícono, con el nombre como tooltip.
 */
export function ControlButton(props: ControlButtonProps) {
  const tone = TONES[props.tone ?? "run"];
  const title = props.title ?? props.label;
  return (
    <button
      type="button"
      data-testid={props.testId}
      disabled={props.disabled}
      onClick={props.onClick}
      title={title}
      aria-label={props.label}
      className={clsx(
        "flex h-11 min-w-10 items-center justify-center gap-0.5 rounded-lg px-2 transition-colors focus-visible:outline focus-visible:outline-2 disabled:pointer-events-none disabled:opacity-40 md:flex-col xl:flex-row xl:gap-1.5 xl:px-2 2xl:gap-2 2xl:px-3",
        tone.button,
      )}
    >
      <FontAwesomeIcon icon={props.icon} fixedWidth className={clsx("text-base", tone.icon)} />
      <span className="hidden flex-col items-start md:flex">
        <span className="grid justify-items-center text-xs font-semibold leading-4 xl:justify-items-start xl:text-sm xl:leading-4">
          <span className="col-start-1 row-start-1">{props.label}</span>
          {props.alternateLabel && (
            <span className="invisible col-start-1 row-start-1" aria-hidden="true">
              {props.alternateLabel}
            </span>
          )}
        </span>
        <kbd className={clsx("hidden font-mono text-[11px] leading-3 xl:block", tone.key)}>
          {props.shortcut}
        </kbd>
      </span>
    </button>
  );
}

type RunButtonProps = {
  testId: string;
  icon: IconDefinition;
  label: string;
  title?: string;
  shortcut: string;
  primary?: boolean;
  /** Este modo es el que está corriendo: el botón pasa a ser "Pausar". */
  isActive: boolean;
  disabled: boolean;
  pauseLabel: string;
  pauseShortcut: string;
  onRun: () => void;
  onPause: () => void;
};

/**
 * Botón de ejecución de la barra de controles (Ciclo, Fase, Instrucción,
 * Final). Mientras su modo está corriendo se convierte en "Pausar".
 */
export function RunButton({ isActive, primary = false, ...props }: RunButtonProps) {
  return isActive ? (
    <ControlButton
      testId={props.testId}
      icon={faPause}
      label={props.pauseLabel}
      alternateLabel={props.label}
      shortcut={props.pauseShortcut}
      tone="pause"
      onClick={props.onPause}
    />
  ) : (
    <ControlButton
      testId={props.testId}
      icon={props.icon}
      label={props.label}
      alternateLabel={props.pauseLabel}
      title={props.title}
      shortcut={props.shortcut}
      tone={primary ? "primary" : "run"}
      disabled={props.disabled}
      onClick={props.onRun}
    />
  );
}
