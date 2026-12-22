import type { Byte } from "@vonsim/common/byte";
import clsx from "clsx";
import { useAtomValue } from "jotai";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";
import {
  aluDecimal,
  aluNote,
  aluOperation,
  aluResult,
  FLAG_HINTS,
  flagBit,
  type FlagName,
  hex,
} from "@/computer/cpu/alu-format";
import { type CpuRegisterName, REGISTER_TONES } from "@/computer/cpu/CpuRegister";
import {
  aluInputsAtom,
  aluSnapshotAtom,
  registerAtoms,
  showriAtom,
  showSPAtom,
} from "@/computer/cpu/state";
import { useShowId } from "@/computer/cpu/useShowId";
import { RegisterDetails } from "@/computer/shared/RegisterDetails";
import type { AnyByteAtom } from "@/computer/shared/types";
import { programUsesInterruptsAtom } from "@/computer/simple-view";
import { instructionEpochAtom } from "@/hooks/change-epoch";
import { useChangeHighlight } from "@/hooks/useChangeHighlight";
import { useFlagsVisibility } from "@/lib/settings";

/** Registros, flags y cuenta de la ALU, en tamaño para el celular. */
export function StepRegisters() {
  const showSP = useAtomValue(showSPAtom);
  const showri = useAtomValue(showriAtom);
  const showid = useShowId();
  const names: CpuRegisterName[] = [
    "AL",
    "BL",
    "CL",
    "DL",
    "IP",
    "IR",
    "MAR",
    "MBR",
    ...(showSP ? (["SP"] as const) : []),
    ...(showri ? (["ri"] as const) : []),
    ...(showid ? (["id"] as const) : []),
  ];

  return (
    <section
      aria-label="CPU"
      data-testid="cpu-component"
      className="rounded-xl border border-stone-700 bg-stone-900 p-2.5"
    >
      <header className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-stone-200">CPU</h3>
        <Flags />
      </header>
      <div className="grid grid-cols-4 gap-2">
        {names.map(name => (
          <StepRegister key={name} name={name} />
        ))}
      </div>
      <AluLine />
    </section>
  );
}

function StepRegister({ name }: { name: CpuRegisterName }) {
  const { low } = useAtomValue(registerAtoms[name] as AnyByteAtom);
  const changed = useChangeHighlight(Number(low));
  const tone = REGISTER_TONES[name];
  const value = low.toString("hex");
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-tour={`register-${name}`}
          data-changed={changed ? "true" : undefined}
          aria-label={`Registro ${name}: ${value}${changed ? ", cambió en el último paso" : ""}`}
          className={clsx(
            "flex h-11 min-w-0 items-stretch overflow-hidden rounded-xl border-2 bg-stone-800 font-mono transition-shadow",
            tone.border,
            changed && "ring ring-amber-300",
          )}
        >
          <span
            className={clsx(
              "flex w-[42%] shrink-0 items-center justify-center text-xs font-bold",
              tone.name,
            )}
          >
            {name}
          </span>
          <span className="flex flex-1 items-center justify-center text-xl font-bold text-stone-50">
            {value}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 overflow-hidden !rounded-xl" collisionPadding={8}>
        <RegisterDetails
          name={name}
          registerKey={`cpu.${name}`}
          value={low}
          headerClassName={tone.header}
        />
      </PopoverContent>
    </Popover>
  );
}

function Flags() {
  const flags = useAtomValue(registerAtoms.FLAGS) as Byte<16>;
  const showInterruptFlag = useAtomValue(programUsesInterruptsAtom);
  const visibility = useFlagsVisibility();
  const names: FlagName[] = [
    ...(showInterruptFlag ? (["I"] as const) : []),
    ...(visibility.includes("SF_OF") ? (["S", "O"] as const) : []),
    "C",
    "Z",
  ];
  return (
    <div className="flex items-center gap-1.5 font-mono text-sm" aria-label="Flags">
      <span className="font-sans text-xs text-stone-300">Flags</span>
      {names.map(name => {
        const on = flagBit(flags.unsigned, name) === 1;
        return (
          <span
            key={name}
            title={FLAG_HINTS[name]}
            className={clsx(
              "rounded-md px-1.5 py-0.5 font-bold",
              on ? "bg-amber-400 text-stone-950" : "bg-stone-800 text-stone-300",
            )}
          >
            {name}={on ? 1 : 0}
          </span>
        );
      })}
    </div>
  );
}

/** La cuenta que hizo la ALU en esta instrucción, si la usó. */
function AluLine() {
  const snapshot = useAtomValue(aluSnapshotAtom);
  const inputs = useAtomValue(aluInputsAtom);
  const epoch = useAtomValue(instructionEpochAtom);
  if (!snapshot || snapshot.epoch !== epoch || snapshot.divideByZero) return null;
  const { symbol, meaning } = aluOperation(snapshot.operation);
  const decimal = aluDecimal(snapshot);
  const note = aluNote(snapshot, inputs?.roles.name ?? snapshot.operation);
  const unary = ["NOT", "NEG"].includes(snapshot.operation);
  return (
    <p className="mt-2 rounded-lg bg-sky-950/60 px-2.5 py-1.5 text-sm text-stone-200">
      <b className="text-sky-300">ALU</b> {meaning}:{" "}
      <span className="font-mono font-bold">
        {unary
          ? `${symbol} ${hex(snapshot.left)}h`
          : `${hex(snapshot.left)}h ${symbol} ${hex(snapshot.right)}h`}{" "}
        = {aluResult(snapshot)}h
      </span>
      {decimal && <span className="text-stone-300"> ({decimal})</span>}
      {note && <span className="text-stone-300"> · {note}</span>}
    </p>
  );
}
