import clsx from "clsx";
import { useAtomValue } from "jotai";

import { programUsesInterruptsAtom } from "@/computer/simple-view";
import { instructionEpochAtom } from "@/hooks/change-epoch";
import { useSettings } from "@/lib/settings";

import { type AluSnapshot, aluSnapshotAtom } from "./state";

const SYMBOLS: Record<string, string> = {
  ADD: "+",
  ADC: "+",
  SUB: "−",
  SBB: "−",
  AND: "AND",
  OR: "OR",
  XOR: "XOR",
  MUL: "×",
  DIV: "÷",
};

const UNARY = new Set(["NOT", "NEG"]);

// Bits de FLAGS (https://vonsim.github.io/docs/cpu/#flags)
const FLAG_BITS = { Z: 0, C: 1, O: 2, S: 3, I: 4 } as const;
type FlagName = keyof typeof FLAG_BITS;

export const FLAG_HINTS: Record<FlagName, string> = {
  Z: "Z (cero): se prende si el resultado es 0",
  C: "C (acarreo): se prende si la cuenta sin signo no entra en 8 bits",
  O: "O (desborde): se prende si la cuenta con signo no entra en 8 bits",
  S: "S (signo): se prende si el resultado es negativo",
  I: "I (interrupciones): habilita las interrupciones",
};

const hex = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
const bit = (value: number, flag: FlagName) => (value >> FLAG_BITS[flag]) & 1;

/** Cuenta de la ALU en notación de alumno, ej. "03 + 02". */
export function aluExpression(s: Pick<AluSnapshot, "operation" | "left" | "right">) {
  if (UNARY.has(s.operation)) return `${s.operation} ${hex(s.left)}`;
  return `${hex(s.left)} ${SYMBOLS[s.operation] ?? s.operation} ${hex(s.right)}`;
}

/**
 * Resultado de la cuenta en hexadecimal. MUL da 16 bits (DL:AL, ej. "0200");
 * DIV por cero no tiene resultado.
 */
export function aluResult(s: Pick<AluSnapshot, "operation" | "result" | "resultHigh">) {
  if (s.operation === "MUL") return `${hex(s.resultHigh ?? 0)}${hex(s.result)}`;
  return hex(s.result);
}

/** Dónde quedó cada parte del resultado de MUL y DIV (van a dos registros). */
export function aluParts(s: Pick<AluSnapshot, "operation" | "result" | "resultHigh">) {
  if (s.operation === "MUL") return `DL=${hex(s.resultHigh ?? 0)} AL=${hex(s.result)}`;
  if (s.operation === "DIV") return `resto DL=${hex(s.resultHigh ?? 0)}`;
  return null;
}

/** Misma cuenta en decimal, para las sumas y restas (ej. "3 + 2 = 5"). */
export function aluDecimal(
  s: Pick<AluSnapshot, "operation" | "left" | "right" | "result" | "resultHigh">,
) {
  if (s.operation === "MUL") {
    return `${s.left} × ${s.right} = ${(s.resultHigh ?? 0) * 256 + s.result}`;
  }
  if (s.operation === "DIV") {
    return `${s.left} ÷ ${s.right} = ${s.result}, resto ${s.resultHigh ?? 0}`;
  }
  const symbol = SYMBOLS[s.operation];
  if (symbol !== "+" && symbol !== "−") return null;
  return `${s.left} ${symbol} ${s.right} = ${s.result}`;
}

/**
 * Muestra grande la última cuenta de la ALU (ej. 03 + 02 = 05) y los flags
 * que dejó prendidos. Queda visible hasta que empieza la instrucción siguiente.
 */
export function AluResultCard({ active }: { active: boolean }) {
  const snapshot = useAtomValue(aluSnapshotAtom);
  const epoch = useAtomValue(instructionEpochAtom);
  const [settings] = useSettings();
  const showInterruptFlag = useAtomValue(programUsesInterruptsAtom);

  if (!snapshot || snapshot.epoch !== epoch) return null;

  const visible: FlagName[] = [];
  if (showInterruptFlag) visible.push("I");
  if (settings.flagsVisibility.includes("SF_OF")) visible.push("S", "O");
  visible.push("C", "Z");

  const decimal = aluDecimal(snapshot);
  const parts = aluParts(snapshot);

  return (
    <div
      data-testid="alu-result-card"
      aria-live="polite"
      className={clsx(
        "absolute left-[284px] top-[126px] z-30 flex w-[96px] flex-col items-center rounded-xl border-2 bg-stone-800 px-1.5 py-1 font-mono leading-tight shadow-lg transition-all duration-300",
        active ? "border-sky-400 shadow-[0_0_14px_2px_rgba(56,189,248,0.35)]" : "border-stone-600",
      )}
    >
      <span className="whitespace-nowrap text-[15px] font-bold text-stone-100">
        {aluExpression(snapshot)}
      </span>
      {snapshot.divideByZero ? (
        <>
          <span className="whitespace-nowrap text-[12px] font-extrabold text-red-400">
            ¡No se puede!
          </span>
          <span
            className="whitespace-nowrap text-[9px] font-bold text-red-300"
            title="Dividir por cero no tiene resultado: la CPU dispara la excepción 0 (interrupción 0)"
          >
            excepción → INT 0
          </span>
        </>
      ) : (
        <span className="whitespace-nowrap text-xl font-extrabold text-sky-300">
          = {aluResult(snapshot)}
        </span>
      )}
      {parts && !snapshot.divideByZero && (
        <span
          className="whitespace-nowrap text-[9px] font-bold text-sky-200"
          title="El resultado ocupa dos registros"
        >
          {parts}
        </span>
      )}
      {decimal && !snapshot.divideByZero && (
        <span
          className="whitespace-nowrap text-[9px] text-stone-400"
          title="La misma cuenta en decimal"
        >
          ({decimal})
        </span>
      )}
      <span className="mt-0.5 flex gap-0.5">
        {visible.map(flag => {
          const on = bit(snapshot.flags, flag) === 1;
          const changed = on !== (bit(snapshot.prevFlags, flag) === 1);
          return (
            <span
              key={flag}
              title={`${FLAG_HINTS[flag]}. Ahora vale ${on ? 1 : 0}${changed ? " (cambió)" : ""}`}
              className={clsx(
                "rounded-md border px-1 text-[10px] font-bold",
                on
                  ? "border-amber-300 bg-amber-400 text-stone-950"
                  : "border-stone-600 bg-stone-900 text-stone-400",
                changed && "ring-2 ring-amber-300/70",
              )}
            >
              {flag}={on ? 1 : 0}
            </span>
          );
        })}
      </span>
    </div>
  );
}
