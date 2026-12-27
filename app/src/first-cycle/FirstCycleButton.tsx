import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";

import { firstCycleProgressAtom, firstCycleViewAtom } from "./state";

/** ¿Ya llegó al final del recorrido alguna vez? */
export const useFirstCycleDone = () => useAtomValue(firstCycleProgressAtom)?.status === "done";

/** Tarjeta del Centro de aprendizaje que abre el recorrido. */
export function FirstCycleButton({
  onOpen,
  className,
}: {
  onOpen: () => void;
  className?: string;
}) {
  const setView = useSetAtom(firstCycleViewAtom);
  const done = useFirstCycleDone();
  return (
    <button
      type="button"
      data-testid="first-cycle-open"
      onClick={() => {
        onOpen();
        setView("tour");
      }}
      className={clsx(
        "flex min-h-14 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors",
        done
          ? "border-stone-700 hover:bg-stone-800/70"
          : "border-mantis-500 bg-mantis-500/15 hover:bg-mantis-500/25",
        className,
      )}
    >
      <span className="icon-[lucide--refresh-cw] size-6 shrink-0 text-mantis-400" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-stone-100">Tu primer ciclo</span>
        <span className="block text-xs text-stone-300">
          {done ? "Terminado. Podés repetirlo" : "¿Recién empezás? Es por acá"}
        </span>
      </span>
      <span className="shrink-0 text-xs text-stone-300">{done ? "✔" : "10 min"}</span>
    </button>
  );
}
