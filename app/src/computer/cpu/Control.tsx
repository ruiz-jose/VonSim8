import { animated } from "@react-spring/web";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { dataAddressesAtom } from "@/computer/memory/state";
import { getSpring } from "@/computer/shared/springs";
import { useTranslate } from "@/lib/i18n";
import { store } from "@/lib/jotai";

import { showMicroprogramAtom } from "./control-step";
import { type MainPhase, type PhaseLabel, phaseOfCpu, phaseText } from "./cycle-phase";
import { Microprogram } from "./Microprogram";
import { cycleAtom } from "./state";

const REGISTERS = new Set([
  "AL",
  "AH",
  "BL",
  "BH",
  "CL",
  "CH",
  "DL",
  "DH",
  "AX",
  "BX",
  "CX",
  "DX",
  "SP",
  "IP",
]);

type DataLabel = { address: number; label: string | null };

function colorizeOperand(operand: string, dataLabels: DataLabel[] = []) {
  // Acceso a memoria: [...]
  if (operand.startsWith("[") && operand.endsWith("]")) {
    const inner = operand.slice(1, -1);
    const isRegister = REGISTERS.has(inner.toUpperCase());
    // Si la dirección corresponde a una variable, mostrar su nombre (ej. [07] x)
    const address = /^[0-9a-f]+h?$/i.test(inner) ? parseInt(inner, 16) : NaN;
    const label = isRegister ? null : dataLabels.find(d => d.address === address)?.label;
    return (
      <span>
        <span className="text-amber-400">[</span>
        <span className={isRegister ? "text-sky-300" : "text-amber-300"}>{inner}</span>
        <span className="text-amber-400">]</span>
        {label && (
          <span
            className="ml-1 rounded bg-green-900/60 px-1 text-sm text-green-300"
            title={`Variable ${label}`}
          >
            {label}
          </span>
        )}
      </span>
    );
  }

  // Registro
  if (REGISTERS.has(operand.toUpperCase())) {
    return <span className="text-sky-300">{operand}</span>;
  }

  // Valor inmediato: número decimal o hexadecimal (ej: 05h, 255, 0FFh)
  if (/^[0-9a-f]+h$/i.test(operand) || /^\d+$/.test(operand)) {
    return <span className="text-violet-300">{operand}</span>;
  }

  // Etiqueta u otro
  return <span className="text-stone-300">{operand}</span>;
}

/** Color de cada fase: el mismo en el recorrido y en la etiqueta compacta. */
const PHASE_CLASSES: Record<MainPhase | "Detener CPU", string> = {
  Búsqueda: "bg-blue-600/30 text-blue-200 ring-1 ring-blue-500",
  Ejecución: "bg-mantis-600/30 text-mantis-200 ring-1 ring-mantis-500",
  Interrupción: "bg-red-600/30 text-red-200 ring-1 ring-red-500",
  "Detener CPU": "bg-red-600/30 text-red-200 ring-1 ring-red-500",
};

/**
 * Las dos fases del ciclo de instrucción (Stallings): búsqueda y ejecución,
 * con la fase en curso encendida. La interrupción aparece solo si ocurre.
 */
function PhaseTrack({ current }: { current: PhaseLabel | null }) {
  const phases: MainPhase[] =
    current?.phase === "Interrupción"
      ? ["Búsqueda", "Ejecución", "Interrupción"]
      : ["Búsqueda", "Ejecución"];
  return (
    <ol className="flex items-center gap-1.5" aria-label="Fases del ciclo de instrucción">
      {phases.map((phase, i) => {
        const on = phase === current?.phase;
        return (
          <li key={phase} className="flex items-center gap-1.5">
            {i > 0 && (
              <span aria-hidden className="icon-[lucide--chevron-right] size-3.5 text-stone-500" />
            )}
            <span
              aria-current={on ? "step" : undefined}
              className={clsx(
                "rounded-full px-3 py-1 text-xs font-bold leading-none transition-colors duration-300",
                on ? PHASE_CLASSES[phase] : "bg-stone-700/50 text-stone-400",
              )}
            >
              {phase}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Instrucción vigente: grande, o en una sola línea si se ve la memoria de control. */
function CurrentInstruction({ compact }: { compact: boolean }) {
  const cycle = useAtomValue(cycleAtom);
  const dataLabels = useAtomValue(dataAddressesAtom);

  const metadata = cycle && "metadata" in cycle ? cycle.metadata : null;
  const phase = phaseOfCpu(cycle?.phase);
  const halting = cycle?.phase === "halting";

  const instruction = metadata ? (
    <div className="flex items-baseline justify-center gap-x-2 whitespace-nowrap font-mono leading-none">
      <span className={clsx("font-bold text-mantis-300", compact ? "text-lg" : "text-3xl")}>
        {metadata.name}
      </span>
      {metadata.operands.length > 0 && (
        <span className={clsx("font-medium", compact ? "text-sm" : "text-xl")}>
          {metadata.operands.map((op, i) => (
            <span key={i}>
              {i > 0 && <span className="text-stone-500">, </span>}
              {colorizeOperand(op, dataLabels)}
            </span>
          ))}
        </span>
      )}
    </div>
  ) : (
    <span className={clsx("text-stone-400", compact ? "text-xs" : "text-sm")}>
      {cycle?.phase === "stopped" ? "CPU detenida" : "Esperando..."}
    </span>
  );

  if (compact) {
    const name = halting ? "Detener CPU" : phase?.phase;
    return (
      <div className="flex items-center justify-center gap-2">
        {metadata && name && (
          <span
            className={clsx(
              "whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold leading-none",
              PHASE_CLASSES[name],
            )}
          >
            {halting ? name : phaseText(phase)}
          </span>
        )}
        {instruction}
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <PhaseTrack current={phase} />
      <div className="flex h-8 items-center">{instruction}</div>
      {/* Alto fijo para que la instrucción no salte cuando cambia el detalle */}
      <span className="h-3 text-[11px] leading-none text-stone-400">
        {halting ? "detiene la CPU" : phase?.detail}
      </span>
    </div>
  );
}

/**
 * Control component, to be used inside <CPU />
 */
export function Control() {
  const translate = useTranslate();
  const showMicro = useAtomValue(showMicroprogramAtom) === true;

  return (
    <>
      <svg viewBox="0 0 650 500" className="pointer-events-none absolute inset-0">
        <animated.path
          d="M 250 310 V 320" // alineado con IR
          className="fill-none stroke-mantis-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={getSpring("cpu.decoder.path")}
        />
        {/* Efecto de brillo adicional para el bus del decodificador */}
        <animated.path
          d="M 250 310 V 320"
          className="fill-none stroke-mantis-300 stroke-1 opacity-50"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          style={getSpring("cpu.decoder.path")}
        />
      </svg>

      <div className="pointer-events-none absolute bottom-[172px] left-[30px] flex w-full items-start">
        <span className="block w-min whitespace-nowrap rounded-t-lg bg-mantis-700 px-2.5 pb-3 pt-1 text-xs font-bold text-white">
          {translate("computer.cpu.control-unit")}
        </span>
      </div>

      <div className="absolute bottom-[17px] left-[30px] flex h-[160px] w-[350px] flex-col items-center overflow-hidden rounded-xl rounded-tl-none border border-stone-600 bg-stone-800">
        <div className="flex h-[26px] w-full shrink-0 items-center justify-between border-b border-stone-700 bg-stone-900/60 pl-3 pr-1.5">
          <span className="text-xs font-bold leading-none text-stone-200">
            {translate("computer.cpu.decoder")}
          </span>
          <button
            type="button"
            aria-label={showMicro ? "Ocultar memoria de control" : "Mostrar memoria de control"}
            title={
              showMicro
                ? "Ocultar la memoria de control y el secuenciador"
                : "Ver cómo la unidad de control lee la memoria de control y envía las señales"
            }
            aria-pressed={showMicro}
            className={clsx(
              "flex items-center gap-1 rounded-md px-1.5 py-1 text-[10px] font-medium leading-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
              showMicro
                ? "bg-mantis-500/20 text-mantis-300"
                : "bg-stone-700 text-stone-300 hover:bg-stone-600 hover:text-white",
            )}
            onClick={() => store.set(showMicroprogramAtom, !showMicro)}
          >
            <span
              className={clsx("size-3", showMicro ? "icon-[lucide--minus]" : "icon-[lucide--plus]")}
            />
            memoria de control
          </button>
        </div>

        {showMicro ? (
          <>
            <div className="mt-1 flex h-[22px] w-full items-center justify-center px-2">
              <CurrentInstruction compact />
            </div>
            <div className="min-h-0 w-full flex-1 px-2 pb-1.5 pt-1">
              <Microprogram />
            </div>
          </>
        ) : (
          <div className="flex w-full flex-1 items-center justify-center px-3">
            <CurrentInstruction compact={false} />
          </div>
        )}
      </div>
    </>
  );
}
