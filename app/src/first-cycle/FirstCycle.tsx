import { useAtom, useAtomValue } from "jotai";
import { useEffect } from "react";
import { createPortal } from "react-dom";

import { useSyntax } from "@/lib/settings";
import { suggestedMission } from "@/missions/levels";
import { completedMissionsAtom } from "@/missions/state";
import { encodeShared } from "@/share/link";

import { SCREENS } from "./screens";
import {
  type FirstCycleProgress,
  firstCycleProgressAtom,
  firstCycleViewAtom,
  resumeScreen,
} from "./state";
import { Tour } from "./Tour";
import { Welcome } from "./Welcome";

/**
 * «Tu primer ciclo»: el recorrido inicial y su bienvenida. Tapan toda la
 * pantalla, para que lo demás no distraiga, y no tocan el programa del editor
 * ni la simulación.
 */
export function FirstCycle() {
  const [view, setView] = useAtom(firstCycleViewAtom);
  if (view !== "welcome" && view !== "tour") return null;
  return <FirstCycleScreen view={view} setView={setView} />;
}

function FirstCycleScreen({
  view,
  setView,
}: {
  view: "welcome" | "tour";
  setView: (view: "tour" | null) => void;
}) {
  const [progress, setProgress] = useAtom(firstCycleProgressAtom);
  const resume = resumeScreen(progress, SCREENS.length);

  const save = (screen: number, status: FirstCycleProgress["status"]) =>
    setProgress({ screen, status: progress?.status === "done" ? "done" : status });

  const close = () => {
    save(progress?.screen ?? 0, "closed");
    setView(null);
  };

  useCoverApp(close);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tu primer ciclo"
      className="fixed inset-0 z-50 flex overflow-y-auto bg-black text-white"
    >
      {view === "welcome" ? (
        <Welcome
          resuming={resume > 0}
          onStart={() => {
            save(resume, "started");
            setView("tour");
          }}
          onSkip={close}
        />
      ) : (
        <Tour
          initial={resume}
          onScreen={screen => save(screen, screen === SCREENS.length - 1 ? "done" : "started")}
          onClose={close}
          finish={<Finish onClose={close} />}
        />
      )}
    </div>,
    document.body,
  );
}

/** Mientras se ve, el simulador de atrás no recibe el foco ni las teclas. */
function useCoverApp(onEscape: () => void) {
  useEffect(() => {
    const app = document.getElementById("root");
    app?.setAttribute("inert", "");
    return () => app?.removeAttribute("inert");
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onEscape();
      // F4 a F9 manejan la simulación
      if (/^F\d+$/.test(event.key)) event.stopPropagation();
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [onEscape]);
}

/** Por dónde seguir: una misión y, si prefiere mirar, el ejemplo guiado. */
function Finish({ onClose }: { onClose: () => void }) {
  const syntax = useSyntax();
  const mission = suggestedMission(useAtomValue(completedMissionsAtom));

  // Los abre SharedLinkOpener, que cuida lo que el alumno tenga escrito
  const open = (type: "mission" | "example", value: string) => {
    onClose();
    window.location.hash = encodeShared({ type, value, syntax });
  };

  return (
    <div className="mt-6 flex flex-col gap-2.5 [@media(max-height:500px)]:mt-3">
      {mission && (
        <button
          type="button"
          onClick={() => open("mission", mission.id)}
          data-testid="first-cycle-mission"
          className="min-h-14 rounded-2xl px-4 py-2 leading-tight text-[#ffffff]"
          style={{ background: "#3b7a2a" }}
        >
          <span className="block text-sm">Seguí con la misión</span>
          <span className="block text-lg font-bold">{mission.title}</span>
        </button>
      )}
      <button
        type="button"
        onClick={() => open("example", "ciclo_instruccion.asm")}
        data-testid="first-cycle-example"
        className="min-h-12 rounded-2xl border border-stone-600 px-4 py-2 font-semibold text-stone-100 active:bg-stone-700"
      >
        Ver el ciclo en el simulador completo
      </button>
      <button
        type="button"
        onClick={onClose}
        className="min-h-11 text-stone-300 underline underline-offset-4 hover:text-white"
      >
        Cerrar
      </button>
    </div>
  );
}
