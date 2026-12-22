import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";
import { useAtomValue } from "jotai";
import { type ReactNode, useEffect, useState } from "react";

import { animated, getSpring } from "@/computer/shared/springs";
import { programUsesInterruptsAtom } from "@/computer/simple-view";
import { instructionEpochAtom } from "@/hooks/change-epoch";
import { store } from "@/lib/jotai";
import { useSettings } from "@/lib/settings";

import {
  aluBits,
  aluDecimal,
  aluNote,
  aluOperation,
  aluResult,
  type AluRoles,
  aluRoles,
  FLAG_HINTS,
  flagBit,
  type FlagName,
  hex,
} from "./alu-format";
import { ALU_SHAPE, CpuComponentsMask } from "./component-mask";
import { generateDataPath } from "./DataBus";
import {
  aluInputsAtom,
  type AluSnapshot,
  aluSnapshotAtom,
  cycleAtom,
  registerAtoms,
} from "./state";

/** Un flag: su letra y su valor. Se enciende cuando vale 1. */
function Flag({
  name,
  on,
  changed,
  id,
}: {
  name: FlagName;
  on: boolean;
  changed: boolean;
  id?: string;
}) {
  return (
    <span
      id={id}
      title={`${FLAG_HINTS[name]}. Ahora vale ${on ? 1 : 0}${changed ? " (cambió)" : ""}`}
      className={clsx(
        "flex h-7 w-[22px] flex-col items-center justify-center gap-px rounded-md font-bold transition-colors duration-200",
        on ? "bg-amber-400 text-stone-950" : "bg-stone-700 text-stone-200",
        changed && "ring-2 ring-amber-300",
      )}
    >
      <span className="text-[10px]">{name}</span>
      <span className="text-sm leading-none">{on ? 1 : 0}</span>
    </span>
  );
}

const CHIP_TONES = {
  left: "border-green-500 text-green-300",
  right: "border-teal-500 text-teal-300",
  result: "border-violet-500 text-violet-300",
} as const;

/**
 * Casillero de la ALU, sobre el bus: de qué registro viene (o a cuál va) y el
 * valor. Sin valor queda punteado, con el nombre de lo que va ahí.
 */
function Chip({
  tone,
  className,
  placeholder,
  label,
  children,
}: {
  tone: keyof typeof CHIP_TONES;
  className: string;
  placeholder: string;
  label?: string | null;
  children?: ReactNode;
}) {
  const full = children !== undefined;
  return (
    <span
      data-testid={`alu-${tone}`}
      className={clsx(
        label && label.length > 4 ? "gap-1" : "gap-1.5",
        "absolute flex h-[30px] items-center justify-center whitespace-nowrap rounded-[10px] border-2 leading-none",
        full
          ? [
              "bg-stone-800 font-mono shadow-md duration-300 animate-in zoom-in-75",
              CHIP_TONES[tone],
            ]
          : "border-dashed border-stone-600 text-[10px] font-medium text-stone-400",
        className,
      )}
    >
      {full ? (
        <>
          {label && (
            <span className={clsx("font-bold", label.length > 4 ? "text-[9px]" : "text-[11px]")}>
              {label}
            </span>
          )}
          <span
            className={clsx(
              "font-extrabold text-stone-50",
              label && label.length > 4 ? "text-base" : "text-lg",
            )}
          >
            {children}
          </span>
        </>
      ) : (
        placeholder
      )}
    </span>
  );
}

/** Debajo del resultado: la misma cuenta en decimal o, si es lógica, en bits. */
function Explanation({ snapshot, instruction }: { snapshot: AluSnapshot; instruction: string }) {
  if (snapshot.divideByZero) {
    return (
      <span
        className="font-bold text-red-300"
        title="Dividir por cero no tiene resultado: la CPU dispara la excepción 0 (interrupción 0)"
      >
        no se puede dividir&nbsp;por&nbsp;0 →&nbsp;INT&nbsp;0
      </span>
    );
  }
  const decimal = aluDecimal(snapshot);
  const bits = aluBits(snapshot);
  const note = aluNote(snapshot, instruction);
  return (
    <>
      {decimal && (
        <span className="font-semibold text-stone-200" title="La misma cuenta en decimal">
          {/* Si no entra en un renglón, el resultado pasa entero al siguiente */}
          {decimal.replace("= ", "=\u00a0")}
        </span>
      )}
      {bits && (
        <span className="flex flex-col font-mono text-[11px] font-semibold" title="En binario">
          {bits.map((line, i) => (
            <span
              key={i}
              className={clsx(
                "whitespace-nowrap",
                i === bits.length - 1
                  ? "border-t border-stone-500 text-violet-300"
                  : i === 0
                    ? "text-green-300"
                    : "text-teal-300",
              )}
            >
              {line}
            </span>
          ))}
        </span>
      )}
      {note && <span className="font-bold text-amber-300 [text-wrap:balance]">{note}</span>}
    </>
  );
}

const NO_PATHS = { left: "", right: "", result: "" };

/** Recorridos de los operandos hasta la ALU y del resultado hasta su destino. */
function aluPaths({ name, left, right, destination }: AluRoles) {
  const operand = (from: AluRoles["left"], side: "left" | "right") =>
    generateDataPath(
      from,
      side,
      name,
      undefined,
      from === "MBR" ? { separateMBRPaths: true, direction: side } : undefined,
    );
  return {
    left: operand(left, "left"),
    right: right && right !== "1" ? operand(right, "right") : "",
    result: destination ? generateDataPath("result start", destination, name) : "",
  };
}

/**
 * ALU component, to be used inside <CPU />
 */
export function ALU({ active = false, dimmed = false }: { active?: boolean; dimmed?: boolean }) {
  const FLAGS = useAtomValue(registerAtoms.FLAGS) as Byte<16>;
  const epoch = useAtomValue(instructionEpochAtom);
  const lastInputs = useAtomValue(aluInputsAtom);
  const lastSnapshot = useAtomValue(aluSnapshotAtom);
  const [paths, setPaths] = useState(NO_PATHS);

  const [settings] = useSettings();
  // El flag I se muestra si el programa usa interrupciones
  const showInterruptFlag = useAtomValue(programUsesInterruptsAtom);

  // La cuenta queda a la vista hasta que empieza la instrucción siguiente
  const inputs = lastInputs?.epoch === epoch ? lastInputs : null;
  const snapshot = inputs && lastSnapshot?.epoch === epoch ? lastSnapshot : null;
  const roles = inputs?.roles;
  const operation = roles && aluOperation(roles.name);

  useEffect(() => {
    const updatePaths = () => {
      // Se lee del store al recibir el evento: el valor del último render puede
      // estar atrasado (por ejemplo, al retroceder un paso no se redibujan los
      // pasos intermedios).
      const cycle = store.get(cycleAtom);
      const roles =
        "metadata" in cycle ? aluRoles(cycle.metadata.name, cycle.metadata.operands) : null;
      setPaths(roles ? aluPaths(roles) : NO_PATHS);
    };
    window.addEventListener("instructionChange", updatePaths);
    return () => window.removeEventListener("instructionChange", updatePaths);
  }, []);

  const flags: FlagName[] = [
    ...(showInterruptFlag ? (["I"] as const) : []),
    ...(settings.flagsVisibility.includes("SF_OF") ? (["S", "O"] as const) : []),
    "C",
    "Z",
  ];

  return (
    <>
      <svg viewBox="0 0 650 500" className="pointer-events-none absolute inset-0">
        <CpuComponentsMask id="cpu-alu-bus-mask" />
        <g mask="url(#cpu-alu-bus-mask)">
          {/* Buses de entrada parametrizados usando paths dinámicos */}
          {/* Bus izquierdo (AL) - Verde más brillante */}
          {paths.left && (
            <animated.path
              className="fill-none stroke-green-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]"
              strokeLinejoin="round"
              d={paths.left}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {/* Bus derecho (BL) - Verde azulado: es un dato, no una dirección */}
          {paths.right && (
            <animated.path
              className="fill-none stroke-teal-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(45,212,191,0.6)]"
              strokeLinejoin="round"
              d={paths.right}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}

          {/* Bus de resultado - Violeta */}
          {paths.result && (
            <animated.path
              className="fill-none stroke-violet-400 stroke-[3px] drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]"
              strokeLinejoin="round"
              d={paths.result}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.results")}
            />
          )}

          {/* Efectos de brillo adicionales para los buses */}
          {paths.left && (
            <animated.path
              className="fill-none stroke-green-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={paths.left}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {paths.right && (
            <animated.path
              className="fill-none stroke-teal-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={paths.right}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.operands")}
            />
          )}
          {paths.result && (
            <animated.path
              className="fill-none stroke-violet-300 stroke-1 opacity-50"
              strokeLinejoin="round"
              d={paths.result}
              pathLength={1}
              strokeDasharray={1}
              style={getSpring("cpu.alu.results")}
            />
          )}
        </g>

        <defs>
          <filter id="aluGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="rgba(56,189,248,0.7)" />
          </filter>
        </defs>

        {/* Se ilumina cuando calcula y se atenúa si no participa */}
        <g className="transition-opacity duration-300" style={{ opacity: dimmed ? 0.3 : 1 }}>
          <path
            d={ALU_SHAPE}
            className={clsx(
              "transition-colors duration-300",
              active ? "fill-sky-800 stroke-sky-300" : "fill-sky-950 stroke-sky-600",
            )}
            strokeWidth={active ? 3 : 2}
            strokeLinejoin="round"
            filter={active ? "url(#aluGlow)" : undefined}
          />
          {!operation && (
            <text
              x={241}
              y={108}
              className="fill-sky-100"
              fontSize="18"
              fontWeight="bold"
              textAnchor="middle"
            >
              ALU
            </text>
          )}
        </g>
      </svg>

      {operation ? (
        // Qué está haciendo: el signo grande, la instrucción y la idea en palabras
        <span
          className={clsx(
            "absolute left-[205px] top-[80px] flex h-[70px] w-[74px] flex-col items-center justify-center text-center leading-none transition-opacity duration-300",
            dimmed && "opacity-30",
          )}
        >
          <animated.span
            className={clsx(
              "flex h-[34px] min-w-[34px] items-center justify-center rounded-full border-2 border-sky-400 px-2 font-extrabold text-white",
              operation.symbol.length > 1 ? "text-base" : "text-3xl",
            )}
            style={getSpring("cpu.alu.operation")}
          >
            {operation.symbol}
          </animated.span>
          {operation.symbol !== roles.name && (
            <span className="mt-1 font-mono text-xs font-bold text-sky-100">{roles.name}</span>
          )}
          <span className="mt-0.5 text-[10px] font-medium text-sky-200">{operation.meaning}</span>
        </span>
      ) : (
        <animated.span
          className={clsx(
            "icon-[lucide--settings] absolute left-[231px] top-[116px] block size-5 transition-opacity duration-300",
            active ? "text-sky-200" : "text-sky-400",
            dimmed && "opacity-30",
          )}
          style={{
            transform: getSpring("cpu.alu.cog").rot.to(t => `rotate(${t * 60}deg)`),
          }}
        />
      )}

      {/* Los dos datos que entran y el resultado que sale, cada uno en su bus */}
      <div
        className="transition-opacity duration-300"
        style={{ opacity: dimmed ? 0.3 : 1 }}
        aria-live="polite"
      >
        <Chip
          tone="left"
          className="left-[98px] top-[70px] w-[72px]"
          placeholder="dato 1"
          label={roles?.left}
        >
          {inputs ? hex(inputs.left) : undefined}
        </Chip>
        <Chip
          tone="right"
          className="left-[98px] top-[130px] w-[72px]"
          placeholder={roles && !roles.right ? "no usa" : "dato 2"}
          label={roles?.right === "1" ? "fijo" : roles?.right}
        >
          {inputs?.roles.right ? hex(inputs.right) : undefined}
        </Chip>
        <Chip
          tone="result"
          className="left-[288px] top-[100px] w-[84px]"
          placeholder="resultado"
          label={roles?.name === "MUL" ? "DL:AL" : roles?.destination}
        >
          {snapshot ? (snapshot.divideByZero ? "—" : aluResult(snapshot)) : undefined}
        </Chip>
        {snapshot && roles && (
          <span className="absolute left-[286px] top-[136px] flex w-[88px] flex-col items-center gap-0.5 text-center text-[11px] leading-tight">
            <Explanation snapshot={snapshot} instruction={roles.name} />
          </span>
        )}
      </div>

      {/* Flags (el contenedor las atenúa sin pisar su animación) */}
      <div className="transition-opacity duration-300" style={{ opacity: dimmed ? 0.3 : 1 }}>
        <animated.div
          className="absolute right-[368px] top-[193px] flex h-9 items-stretch rounded-[10px] border-2 border-amber-400 bg-stone-800 font-mono leading-none shadow-md"
          style={getSpring("cpu.FLAGS")}
        >
          <span className="flex items-center rounded-l-[7px] bg-amber-900 px-1.5 text-[10px] font-bold text-amber-200">
            FLAGS
          </span>
          <span className="flex items-center gap-1 px-1">
            {flags.map(name => (
              <Flag
                key={name}
                name={name}
                id={name === "I" ? "flag-i-indicator" : undefined}
                on={flagBit(FLAGS.unsigned, name) === 1}
                changed={
                  !!snapshot && flagBit(snapshot.flags, name) !== flagBit(snapshot.prevFlags, name)
                }
              />
            ))}
          </span>
        </animated.div>
      </div>
    </>
  );
}
