import clsx from "clsx";

import { CellLabel } from "./CellLabel";

/**
 * Rótulos de una celda de programa, como los de las variables (DB): el mnemónico
 * en el primer byte de la instrucción, el operando en los bytes siguientes y la
 * etiqueta del código (ej. "bucle:") sobre la celda a la que apunta.
 */
export function InstructionBadges({
  mnemonic,
  codeLabel,
  operand,
  className,
}: {
  mnemonic: string | null;
  codeLabel: string | null;
  operand: string | null;
  /** Color del rótulo según el tipo de contenido. */
  className: string;
}) {
  return (
    <>
      {codeLabel && (
        // La etiqueta del código (ej. "bucle:") marca la dirección a la que se salta
        <span
          className="pointer-events-none absolute -top-2 left-0 z-30 max-w-[41px] truncate rounded bg-violet-800 px-1 py-px font-sans text-[10px] font-semibold leading-none text-violet-100 shadow"
          title={`Etiqueta ${codeLabel}`}
        >
          {codeLabel}:
        </span>
      )}
      <CellLabel
        className={clsx(className, mnemonic ? "font-bold" : "opacity-90", codeLabel && "mt-0.5")}
        title={mnemonic ? `Instrucción ${operand ?? mnemonic}` : `Operando ${operand ?? ""}`}
      >
        {mnemonic ?? operand ?? ""}
      </CellLabel>
    </>
  );
}
