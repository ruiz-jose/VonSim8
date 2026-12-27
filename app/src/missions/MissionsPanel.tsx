import clsx from "clsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useState } from "react";

import { barButton } from "@/editor/bar-button";
import { FirstCycleButton, useFirstCycleDone } from "@/first-cycle/FirstCycleButton";
import { learningOpenAtom, learningTabAtom } from "@/learning/state";
import { useSyntax } from "@/lib/settings";

import { type LevelProgress, levelProgress, missionsOf, validDone } from "./levels";
import { missions } from "./missions";
import {
  activeMissionIdAtom,
  completedMissionsAtom,
  findMission,
  loadMissionCode,
  missionResultAtom,
} from "./state";
import { missionStatement } from "./syntax";
import type { Mission, MissionLevel } from "./types";

/** Botón "Misiones" de la barra del editor: abre el Centro de aprendizaje en el mapa. */
export function MissionsButton() {
  const setOpen = useSetAtom(learningOpenAtom);
  const setTab = useSetAtom(learningTabAtom);
  const activeId = useAtomValue(activeMissionIdAtom);
  const completed = useAtomValue(completedMissionsAtom);
  const active = findMission(activeId);
  const done = validDone(completed);
  const earned = levelProgress(completed).filter(p => p.earned).length;

  return (
    <button
      type="button"
      data-testid="missions-button"
      onClick={() => {
        setTab("misiones");
        setOpen(true);
      }}
      className={clsx(barButton, active && "bg-sky-500/15 text-sky-200 hover:bg-sky-500/25")}
      title="Centro de aprendizaje: mapa de misiones con insignias y tutoriales"
    >
      <span className="icon-[lucide--target] size-4 shrink-0" aria-hidden />
      <span className="editor-bar-label">Misiones</span>
      <span className="editor-bar-count rounded-full bg-stone-700/80 px-1.5 font-mono text-[10px] text-stone-300">
        {done.length}/{missions.length}
      </span>
      {earned > 0 && (
        <span
          className="flex items-center gap-0.5 text-[10px] text-amber-300"
          aria-label={`${earned} insignias`}
        >
          <span className="icon-[lucide--award] size-3.5" />
          {earned}
        </span>
      )}
    </button>
  );
}

/** Pestaña "Misiones" del Centro de aprendizaje: mapa de niveles, insignias y retos. */
export function MissionsPanel({ onChosen }: { onChosen: () => void }) {
  const syntax = useSyntax();
  const [activeId, setActiveId] = useAtom(activeMissionIdAtom);
  const completed = useAtomValue(completedMissionsAtom);
  const setResult = useSetAtom(missionResultAtom);
  const active = findMission(activeId);
  const done = validDone(completed);
  const progress = levelProgress(completed);
  const earned = progress.filter(p => p.earned).length;
  const firstCycleDone = useFirstCycleDone();

  // Nivel que se muestra al abrir: el de la misión abierta o el primero sin terminar.
  // Después el alumno elige el nivel en el mapa.
  const [selected, setSelected] = useState<MissionLevel>(
    () => active?.level ?? progress.find(p => !p.earned)?.level.id ?? progress[0].level.id,
  );

  const current = progress.find(p => p.level.id === selected) ?? progress[0];

  const choose = (mission: Mission) => {
    onChosen();
    if (active?.id === mission.id) return;
    loadMissionCode(mission, active?.id ?? null);
    setActiveId(mission.id);
    setResult(null);
  };

  return (
    <div>
      {!firstCycleDone && (
        <div className="px-3 pt-3">
          <FirstCycleButton onOpen={onChosen} />
        </div>
      )}
      <div className="flex items-start gap-2 px-4 pt-3">
        <p className="flex-1 text-xs text-stone-400">
          Elegí un reto y seguí la consigna: el simulador lo corrige solo. Cumplí todas las misiones
          de un nivel para ganar su insignia.
        </p>
        <span className="shrink-0 text-xs text-stone-400">
          {earned}/{progress.length} insignias
        </span>
      </div>

      <LevelMap progress={progress} selected={selected} onSelect={setSelected} />

      <div className="border-t border-stone-700/50 px-3 pb-3 pt-2">
        <div className="flex items-center gap-2 px-1">
          <span className={clsx(current.level.icon, "size-4", current.level.colors.text)} />
          <span className="font-semibold text-stone-100">{current.level.title}</span>
          <span className="text-xs text-stone-400">{current.level.topics}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 px-1 text-xs">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-stone-700"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={current.total}
            aria-valuenow={current.done}
            aria-label={`Progreso del nivel ${current.level.title}`}
          >
            <div
              className={clsx("h-full rounded-full", current.level.colors.bar)}
              style={{ width: `${(current.done / current.total) * 100}%` }}
            />
          </div>
          <span className="font-mono text-stone-400">
            {current.done}/{current.total}
          </span>
        </div>
        <p
          className={clsx(
            "mt-1 flex items-center gap-1 px-1 text-xs",
            current.earned ? "text-amber-300" : "text-stone-500",
          )}
        >
          <span className="icon-[lucide--award] size-3.5" />
          {current.earned
            ? `Insignia ganada: ${current.level.badge}`
            : `Insignia: ${current.level.badge}`}
        </p>

        <div className="mt-2">
          {missionsOf(current.level.id).map(mission => {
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
                  <span className="block text-sm font-medium text-stone-100">{mission.title}</span>
                  <span className="block text-xs text-stone-400">
                    {missionStatement(mission, syntax)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Camino de niveles: una insignia por tema, unidas por una línea que se colorea al avanzar. */
function LevelMap({
  progress,
  selected,
  onSelect,
}: {
  progress: LevelProgress[];
  selected: MissionLevel;
  onSelect: (level: MissionLevel) => void;
}) {
  return (
    <ol className="grid grid-cols-3 items-start gap-y-3 px-2 py-3" aria-label="Niveles">
      {progress.map(({ level, done, total, earned }, i) => (
        <li key={level.id} className="relative flex flex-col items-center">
          {/* Van de a tres por renglón: cada uno empieza sin línea */}
          {i % 3 > 0 && (
            <span
              aria-hidden
              className={clsx(
                "absolute right-1/2 top-5 h-0.5 w-full -translate-y-1/2",
                progress[i - 1].earned ? "bg-amber-400/60" : "bg-stone-700",
              )}
            />
          )}
          <button
            type="button"
            onClick={() => onSelect(level.id)}
            data-testid={`level-${level.id}`}
            aria-pressed={selected === level.id}
            aria-label={`${level.title}: ${done} de ${total} misiones${earned ? ", insignia ganada" : ""}`}
            title={earned ? `Insignia ganada: ${level.badge}` : `Insignia: ${level.badge}`}
            className={clsx(
              "relative z-10 flex size-10 items-center justify-center rounded-full border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400",
              earned
                ? level.colors.earned
                : done > 0
                  ? "border-dashed border-stone-500 bg-stone-800"
                  : "border-stone-700 bg-stone-900",
              selected === level.id && "ring-2 ring-stone-300 ring-offset-2 ring-offset-stone-900",
            )}
          >
            <span
              className={clsx(
                level.icon,
                "size-5",
                earned || done > 0 ? level.colors.text : "text-stone-500",
              )}
            />
            {earned && (
              <span className="absolute -bottom-1 -right-1 flex size-4 items-center justify-center rounded-full bg-amber-400 text-stone-900">
                <span className="icon-[lucide--award] size-3" />
              </span>
            )}
          </button>
          <span
            className={clsx(
              "mt-1 text-[10px] font-medium sm:text-[11px]",
              selected === level.id ? "text-stone-100" : "text-stone-400",
            )}
          >
            {level.title}
          </span>
          <span className="font-mono text-[10px] text-stone-500">
            {done}/{total}
          </span>
        </li>
      ))}
    </ol>
  );
}
