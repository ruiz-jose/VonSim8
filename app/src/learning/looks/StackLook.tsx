import clsx from "clsx";
import { useState } from "react";

import { hex } from "@/computer/cpu/alu-format";

import { Box, Code } from "../ui";

/** SP empieza en FFh y baja una celda antes de guardar. */
const EMPTY = 0xff;
const VALUES = [5, 8, 3];
const CELLS = [0xfc, 0xfd, 0xfe];

/** La pila: PUSH apila, POP desapila y SP marca el tope. */
export function StackLook() {
  const [count, setCount] = useState(0);
  const [message, setMessage] = useState("La pila está vacía. Probá con PUSH.");
  const sp = EMPTY - count;

  const push = () => {
    setMessage(`PUSH: SP bajó a ${hex(sp - 1)}h y ahí se guardó el ${VALUES[count]}.`);
    setCount(count + 1);
  };
  const pop = () => {
    setMessage(
      `POP: salió el ${VALUES[count - 1]}, el último que había entrado. SP subió a ${hex(sp + 1)}h.`,
    );
    setCount(count - 1);
  };

  const button =
    "min-h-12 flex-1 rounded-lg border-2 border-yellow-500/60 bg-yellow-500/15 font-mono text-base font-bold text-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400 disabled:border-stone-600 disabled:bg-stone-800 disabled:text-stone-400";

  return (
    <>
      <p>
        La pila es una parte de la memoria que funciona como una pila de platos: se pone arriba y se
        saca de arriba. <Code>SP</Code> guarda la dirección del tope.
      </p>
      <Box>
        <ol className="flex flex-col gap-1.5" aria-label="Celdas de la pila">
          {CELLS.map(address => {
            const index = EMPTY - 1 - address;
            const used = index < count;
            const top = used && address === sp;
            return (
              <li key={address} className="flex items-center gap-3 font-mono">
                <span className="w-9 text-sm text-stone-300">{hex(address)}h</span>
                <span
                  className={clsx(
                    "flex h-10 w-24 items-center justify-center rounded-lg border-2 text-lg font-bold",
                    used
                      ? "border-yellow-500 bg-yellow-500/20 text-stone-50"
                      : "border-dashed border-stone-600 text-stone-500",
                  )}
                >
                  {used ? VALUES[index] : ""}
                </span>
                {top && <span className="font-bold text-yellow-300">← SP</span>}
              </li>
            );
          })}
        </ol>
        <p role="status" className="min-h-12">
          {message}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className={button}
            onClick={push}
            disabled={count === VALUES.length}
          >
            PUSH{count < VALUES.length && ` ${VALUES[count]}`}
          </button>
          <button type="button" className={button} onClick={pop} disabled={count === 0}>
            POP
          </button>
        </div>
      </Box>
      <p>
        En un programa, <Code>PUSH</Code> guarda lo que hay en un registro. <Code>CALL</Code>{" "}
        también usa la pila: ahí deja la dirección para volver, y <Code>RET</Code> la saca.
      </p>
    </>
  );
}
