import clsx from "clsx";
import { useState } from "react";

import { Box, Choices, Code } from "../ui";

const VALUES = [3, 5, 8].map(value => ({ value, text: value }));

/** Cómo decide la CPU: CMP resta, el flag Z anota si dio cero y JZ lo lee. */
export function JumpLook() {
  const [al, setAl] = useState(3);
  const result = al - 5;
  const zero = result === 0;

  return (
    <>
      <p>La CPU no «ve» si dos números son iguales. Los resta y se fija si dio cero.</p>
      <Box>
        <Choices label="Elegí cuánto vale AL" options={VALUES} value={al} onChange={setAl} />
        <dl
          aria-live="polite"
          className="grid grid-cols-[auto_1fr] items-center gap-3 [&>dt]:font-mono [&>dt]:font-bold"
        >
          <dt className="text-blue-300">CMP AL, 5</dt>
          <dd>
            {al} − 5 = {result < 0 ? `−${-result}` : result}
          </dd>
          <dt>Flag Z</dt>
          <dd className="flex items-center gap-2.5">
            <span
              data-testid="look-z"
              className={clsx(
                "flex size-9 shrink-0 items-center justify-center rounded-lg font-mono text-lg font-bold",
                zero ? "bg-[#3b7a2a] text-[#ffffff]" : "bg-stone-700 text-stone-50",
              )}
            >
              {zero ? 1 : 0}
            </span>
            {zero ? "La resta dio cero" : "La resta no dio cero"}
          </dd>
          <dt className="text-blue-300">JZ Iguales</dt>
          <dd className="font-bold text-stone-50">
            {zero ? "Salta a Iguales" : "No salta: sigue de largo"}
          </dd>
        </dl>
      </Box>
      <p>
        <Code>CMP</Code> no guarda el resultado de la resta: solo cambia los flags. El salto los lee
        después.
      </p>
    </>
  );
}
