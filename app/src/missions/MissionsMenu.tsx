import clsx from "clsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useState } from "react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/Popover";

import { missions } from "./missions";
import {
  activeMissionIdAtom,
  completedMissionsAtom,
  findMission,
  loadMissionCode,
  missionResultAtom,
} from "./state";
import type { Mission, MissionLevel } from "./types";

const LEVELS: MissionLevel[] = ["Primeros pasos", "Decisiones", "Bucles y tablas"];

/** Botón "Misiones" de la barra del editor, con la lista de retos. */
export function MissionsMenu() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useAtom(activeMissionIdAtom);
  const completed = useAtomValue(completedMissionsAtom);
  const setResult = useSetAtom(missionResultAtom);
  const active = findMission(activeId);
  const done = Array.isArray(completed) ? completed : [];

  const choose = (mission: Mission) => {
    setOpen(false);
    if (active?.id === mission.id) return;
    loadMissionCode(mission, active?.id ?? null);
    setActiveId(mission.id);
    setResult(null);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid="missions-button"
          className={clsx(
            "flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-mantis-500",
            active
              ? "border-sky-500/40 bg-sky-500/15 text-sky-200 hover:bg-sky-500/25"
              : "border-stone-600 text-stone-200 hover:bg-stone-800",
          )}
          title="Retos cortos con verificación automática"
        >
          <span className="icon-[lucide--target] size-4" />
          <span className="max-sm:sr-only">Misiones</span>
          <span className="rounded-full bg-stone-700/80 px-1.5 font-mono text-[10px] text-stone-300">
            {done.length}/{missions.length}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        side="top"
        className="w-80 border-stone-600/50 bg-stone-900/95 p-0 backdrop-blur-md"
      >
        <div className="border-b border-stone-700/50 px-4 py-3">
          <div className="flex items-center gap-2 font-semibold text-white">
            <span className="icon-[lucide--target] size-5 text-sky-400" />
            Misiones
          </div>
          <p className="mt-1 text-xs text-stone-400">
            Elegí un reto, escribí el programa y tocá <strong>Verificar</strong>: el simulador lo
            prueba con distintos datos y te dice si cumple.
          </p>
        </div>
        <div className="custom-scrollbar max-h-80 space-y-3 overflow-y-auto p-3">
          {LEVELS.map(level => (
            <div key={level}>
              <div className="mb-1 px-1 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                {level}
              </div>
              {missions
                .filter(m => m.level === level)
                .map(mission => {
                  const isDone = done.includes(mission.id);
                  return (
                    <button
                      key={mission.id}
                      type="button"
                      onClick={() => choose(mission)}
                      className={clsx(
                        "flex w-full items-start gap-2 rounded-lg p-2 text-left transition-colors hover:bg-stone-800/70",
                        active?.id === mission.id && "bg-sky-500/10",
                      )}
                    >
                      <span
                        className={clsx(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs",
                          isDone
                            ? "bg-mantis-500/25 text-mantis-300"
                            : "border border-stone-600 text-stone-500",
                        )}
                        aria-label={isDone ? "Cumplida" : "Pendiente"}
                      >
                        {isDone ? "✔" : ""}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-stone-100">
                          {mission.title}
                        </span>
                        <span className="block text-xs text-stone-400">{mission.statement}</span>
                      </span>
                    </button>
                  );
                })}
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
