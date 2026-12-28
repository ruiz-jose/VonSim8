import clsx from "clsx";
import { useState } from "react";

import { Box, Choices, Code } from "../ui";
import { bits } from "./encode";

const LIGHTS = [
  { value: 1, name: "roja", on: "bg-red-500" },
  { value: 2, name: "amarilla", on: "bg-amber-400" },
  { value: 4, name: "verde", on: "bg-green-500" },
];

/** Los puertos: OUT manda AL al semáforo del puerto 50h. */
export function PortLook() {
  const [al, setAl] = useState(4);
  const [port, setPort] = useState(0);
  const light = LIGHTS.find(l => l.value === port);

  return (
    <>
      <p>
        Cada dispositivo tiene un número, su <b>puerto</b>. El del semáforo es <Code>50h</Code>.
        Para prender una luz, la CPU manda un número a ese puerto.
      </p>
      <Box>
        <Choices
          label="Elegí cuánto vale AL"
          options={LIGHTS.map(l => ({ value: l.value, text: l.value }))}
          value={al}
          onChange={setAl}
        />
        <button
          type="button"
          onClick={() => setPort(al)}
          className="min-h-12 rounded-lg border-2 border-fuchsia-500/60 bg-fuchsia-500/15 font-mono text-base font-bold text-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
        >
          OUT 50h, AL
        </button>
        <div className="flex items-center gap-4">
          <div className="flex flex-col gap-1.5 rounded-xl bg-[#1c1917] p-2" aria-hidden>
            {LIGHTS.map(l => (
              <span
                key={l.value}
                className={clsx("size-8 rounded-full", port === l.value ? l.on : "bg-[#44403c]")}
              />
            ))}
          </div>
          <div role="status">
            <p>
              En el puerto 50h hay <Code>{bits(port, 8)}b</Code>
            </p>
            <p className="mt-1">
              {light
                ? `El bit que vale ${light.value} está en 1: se prende la luz ${light.name}.`
                : "Todos los bits están en 0: no hay ninguna luz prendida."}
            </p>
          </div>
        </div>
      </Box>
      <p>
        <Code>IN</Code> hace el camino contrario: trae a <Code>AL</Code> lo que hay en el puerto,
        por ejemplo la tecla que se apretó.
      </p>
    </>
  );
}
