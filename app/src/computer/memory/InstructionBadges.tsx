import clsx from "clsx";

import { kindColors } from "@/computer/shared/kind-colors";

/**
 * Rótulos de una celda de programa, como los de las variables (DB): el mnemónico
 * en el primer byte de la instrucción, el operando en los bytes siguientes y la
 * etiqueta del código (ej. "bucle:") sobre la celda a la que apunta.
 */
export function InstructionBadges({
  mnemonic,
  codeLabel,
  operand,
}: {
  mnemonic: string | null;
  codeLabel: string | null;
  operand: string | null;
}) {
  const text = mnemonic ?? operand;
  return (
    <>
      {codeLabel && (
        // La etiqueta del código (ej. "bucle:") marca la dirección a la que se salta
        <span
          className="pointer-events-none absolute -top-2 left-0.5 z-30 max-w-[38px] truncate rounded bg-violet-800 px-0.5 font-sans text-[10px] font-semibold text-violet-100 shadow"
          title={`Etiqueta ${codeLabel}`}
          style={{ lineHeight: 1 }}
        >
          {codeLabel}:
        </span>
      )}
      <span
        className={clsx(
          "pointer-events-none absolute left-0.5 max-w-[34px] truncate rounded px-0.5 font-sans text-[10px] font-semibold",
          codeLabel ? "top-1.5" : "top-0.5",
          mnemonic ? kindColors.code.badge : "bg-stone-900/80 text-blue-300",
        )}
        title={mnemonic ? `Instrucción ${operand ?? mnemonic}` : `Operando ${operand ?? ""}`}
        style={{ lineHeight: 1 }}
      >
        {text || "📘"}
      </span>
    </>
  );
}
