import clsx from "clsx";
import { useState } from "react";

import { Box, Choices, Code } from "../ui";
import { bits, encode, type Operation, OPERATIONS, type Register, REGISTERS } from "./encode";

const operations = (Object.keys(OPERATIONS) as Operation[]).map(value => ({ value, text: value }));
const registers = (Object.keys(REGISTERS) as Register[]).map(value => ({ value, text: value }));

/** De la instrucción a sus bytes: se elige la instrucción y se arma el byte. */
export function BinaryLook() {
  const [operation, setOperation] = useState<Operation>("ADD");
  const [to, setTo] = useState<Register>("AL");
  const [from, setFrom] = useState<Register>("BL");
  const byte = encode(operation, to, from);

  const parts = [
    { name: "operación", text: operation, value: bits(OPERATIONS[operation], 4), color: "blue" },
    { name: "destino", text: to, value: bits(REGISTERS[to], 2), color: "amber" },
    { name: "origen", text: from, value: bits(REGISTERS[from], 2), color: "green" },
  ];

  return (
    <>
      <p>
        La memoria solo guarda números. Por eso cada instrucción se escribe con ceros y unos, y cada
        grupo de bits dice una cosa.
      </p>
      <Box>
        <Choices label="Operación" options={operations} value={operation} onChange={setOperation} />
        <Choices label="Destino" options={registers} value={to} onChange={setTo} />
        <Choices label="Origen" options={registers} value={from} onChange={setFrom} />
        <div aria-live="polite" className="border-t border-stone-600 pt-3">
          <p className="text-center font-mono text-lg font-bold text-stone-50">
            {operation} {to}, {from}
          </p>
          <div className="mt-2 flex justify-center gap-1.5">
            {parts.map(part => (
              <div key={part.name} className="text-center">
                <span
                  data-testid={`bits-${part.name}`}
                  className={clsx(
                    "block rounded-lg px-2.5 py-1.5 font-mono text-xl font-bold tracking-wider",
                    part.color === "blue" && "bg-blue-500/20 text-blue-300",
                    part.color === "amber" && "bg-amber-500/20 text-amber-300",
                    part.color === "green" && "bg-green-500/20 text-green-300",
                  )}
                >
                  {part.value}
                </span>
                <span className="mt-1 block text-xs text-stone-300">
                  {part.name}
                  <br />
                  {part.text}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-sm text-stone-200">
            En hexadecimal es <Code>{byte.toString(16).toUpperCase().padStart(2, "0")}h</Code>
          </p>
        </div>
      </Box>
      <p>
        Si el origen es un número, como en <Code>MOV AL, 5</Code>, el 5 no entra en ese byte: va en
        el siguiente.
      </p>
    </>
  );
}
