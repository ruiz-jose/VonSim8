import clsx from "clsx";
import { useState } from "react";

import { Box } from "../ui";

/** INT 3 está en 08h y ocupa dos bytes: la instrucción siguiente está en 0Ah. */
const SCENES = [
  {
    title: "Llega la interrupción",
    text: "El programa ejecuta INT 3. IP ya apunta a la instrucción siguiente, en 0Ah.",
    ip: "0Ah",
    stack: "vacía",
  },
  {
    title: "Guarda por dónde iba",
    text: "Para poder volver, la CPU apila FLAGS y también IP.",
    ip: "0Ah",
    stack: "FLAGS, 0Ah",
  },
  {
    title: "Busca la rutina",
    text: "En la celda 03h del vector está la dirección de la rutina: 40h. Esa dirección pasa a IP.",
    ip: "40h",
    stack: "FLAGS, 0Ah",
  },
  {
    title: "Ejecuta la rutina",
    text: "La CPU ejecuta las instrucciones que están desde 40h, hasta llegar a IRET.",
    ip: "40h y siguientes",
    stack: "FLAGS, 0Ah",
  },
  {
    title: "Vuelve al programa",
    text: "IRET desapila IP y FLAGS. El programa sigue en 0Ah, como si nada.",
    ip: "0Ah",
    stack: "vacía",
  },
];

/** Una interrupción, de a un paso: guardar, buscar la rutina, ejecutarla y volver. */
export function InterruptLook() {
  const [scene, setScene] = useState(0);
  const last = scene === SCENES.length - 1;
  const { title, text, ip, stack } = SCENES[scene];

  return (
    <>
      <p>
        Una interrupción hace que la CPU deje un momento lo que estaba haciendo, atienda otra cosa y
        vuelva.
      </p>
      <Box>
        <div className="flex gap-1.5" aria-hidden>
          {SCENES.map((s, i) => (
            <span
              key={s.title}
              className={clsx(
                "h-1.5 flex-1 rounded-full",
                i <= scene ? "bg-rose-500" : "bg-stone-700",
              )}
            />
          ))}
        </div>
        <div role="status" className="min-h-28">
          <h3 className="font-bold text-stone-50">
            {scene + 1}. {title}
          </h3>
          <p className="mt-1">{text}</p>
        </div>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-stone-800 px-3 py-2">
            <dt className="text-sm text-stone-300">IP</dt>
            <dd className="font-mono font-bold text-red-300">{ip}</dd>
          </div>
          <div className="rounded-lg bg-stone-800 px-3 py-2">
            <dt className="text-sm text-stone-300">Pila</dt>
            <dd className="font-mono font-bold text-yellow-300">{stack}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => setScene(last ? 0 : scene + 1)}
          className="min-h-12 rounded-lg border-2 border-stone-600 bg-stone-800 font-semibold text-stone-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
        >
          {last ? "Ver de nuevo" : "¿Y después?"}
        </button>
      </Box>
      <p>
        También puede interrumpir un dispositivo, como el teclado. Y con <b>DMA</b>, un módulo copia
        datos en la memoria sin la CPU y la interrumpe para avisar que terminó.
      </p>
    </>
  );
}
