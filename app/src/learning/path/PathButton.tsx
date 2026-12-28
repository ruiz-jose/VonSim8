import clsx from "clsx";
import { useAtomValue, useSetAtom } from "jotai";

import { barButton } from "@/editor/bar-button";
import { activeMissionIdAtom, findMission } from "@/missions/state";

import { learningOpenAtom, learningViewAtom } from "../state";
import { pathProgressAtom, tryingAtom } from "./state";

/** Botón «Mi camino» de la barra del editor: abre los temas, con el paso que sigue arriba. */
export function PathButton() {
  const setOpen = useSetAtom(learningOpenAtom);
  const setView = useSetAtom(learningViewAtom);
  const inMission = findMission(useAtomValue(activeMissionIdAtom)) !== null;
  const trying = useAtomValue(tryingAtom) !== null;
  const badges = useAtomValue(pathProgressAtom).filter(p => p.complete).length;

  return (
    <button
      type="button"
      data-testid="path-button"
      onClick={() => {
        setView({ screen: "path" });
        setOpen(true);
      }}
      className={clsx(
        barButton,
        (inMission || trying) && "bg-sky-500/15 text-sky-200 hover:bg-sky-500/25",
      )}
      title="Los temas de la materia, paso a paso"
    >
      <span className="icon-[lucide--route] size-4 shrink-0" aria-hidden />
      <span className="editor-bar-label">Mi camino</span>
      {badges > 0 && (
        <span
          className="flex items-center gap-0.5 text-[10px] text-amber-300"
          aria-label={badges === 1 ? "1 insignia" : `${badges} insignias`}
        >
          <span className="icon-[lucide--award] size-3.5" />
          {badges}
        </span>
      )}
    </button>
  );
}
