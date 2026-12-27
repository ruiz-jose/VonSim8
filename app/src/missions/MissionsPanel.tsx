import clsx from "clsx";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { useState } from "react";

import { barButton } from "@/editor/bar-button";
import { FirstCycleButton, useFirstCycleDone } from "@/first-cycle/FirstCycleButton";
import { learningOpenAtom, learningTabAtom } from "@/learning/state";
import { useSyntax } from "@/lib/settings";

import {
  findLevel,
  type LevelProgress,
  levelProgress,
  missionsOf,
  stages,
  stagesInUse,
  suggestedMission,
  validDone,
} from "./levels";
import { missions } from "./missions";
import {
  activeMissionIdAtom,
  completedMissionsAtom,
  findMission,
  loadMissionCode,
  missionResultAtom,
  showAllLevelsAtom,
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
      {/* Antes de cumplir la primera, el total solo asusta */}
      {done.length > 0 && (
        <span className="editor-bar-count rounded-full bg-stone-700/80 px-1.5 font-mono text-[10px] text-stone-300 max-[400px]:hidden">
          {done.length}/{missions.length}
        </span>
      )}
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
  const suggested = suggestedMission(completed);

  const [showAll, setShowAll] = useAtom(showAllLevelsAtom);
  const inUse = stagesInUse(progress, active?.level);
  const visible = showAll === true ? stages.length : inUse;
  const hiddenLevels = stages.slice(inUse).reduce((sum, stage) => sum + stage.levels.length, 0);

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
      {/* Una sola sugerencia: el recorrido inicial y, cuando lo terminó, la misión que sigue */}
      <div className="px-3 pt-3">
        {!firstCycleDone ? (
          <FirstCycleButton onOpen={onChosen} />
        ) : (
          suggested &&
          suggested.id !== active?.id && (
            <NextMission
              mission={suggested}
              started={done.length > 0}
              onClick={() => choose(suggested)}
            />
          )
        )}
      </div>
      <div className="flex items-start gap-2 px-4 pt-3">
        <p className="flex-1 text-xs text-stone-400">
          Elegí una misión: el simulador la corrige solo. Al completar un nivel ganás su insignia.
        </p>
        {earned > 0 && (
          <span className="shrink-0 text-xs text-stone-400">
            {earned}/{progress.length} insignias
          </span>
        )}
      </div>

      <div className="py-1">
        {stages.slice(0, visible).map(stage => (
          <LevelRow
            key={stage.title}
            title={stage.title}
            progress={progress.filter(p => stage.levels.includes(p.level.id))}
            selected={selected}
            onSelect={setSelected}
          />
        ))}
      </div>
      {hiddenLevels > 0 && (
        <button
          type="button"
          data-testid="all-levels"
          aria-expanded={showAll === true}
          onClick={() => {
            setShowAll(!showAll);
            // Que no quede elegido un nivel que se acaba de esconder
            if (showAll && !stages.slice(0, inUse).some(s => s.levels.includes(selected))) {
              setSelected(stages[0].levels[0]);
            }
          }}
          className="mx-auto mb-1 flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-mantis-300 hover:bg-stone-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-mantis-400"
        >
          {showAll ? "Ver menos niveles" : `Ver ${hiddenLevels} niveles más`}
          <span
            className={clsx("icon-[lucide--chevron-down] size-4", showAll && "rotate-180")}
            aria-hidden
          />
        </button>
      )}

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

/** La misión que sigue, a un toque: quien no sabe cuál elegir no tiene que recorrer el mapa. */
function NextMission({
  mission,
  started,
  onClick,
}: {
  mission: Mission;
  /** Ya cumplió alguna. */
  started: boolean;
  onClick: () => void;
}) {
  const level = findLevel(mission.level);
  return (
    <button
      type="button"
      data-testid="next-mission"
      onClick={onClick}
      className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-mantis-500 bg-mantis-500/15 px-3 py-2 text-left transition-colors hover:bg-mantis-500/25"
    >
      <span className={clsx(level.icon, "size-6 shrink-0", level.colors.text)} aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-stone-300">
          {started ? "Seguí con esta misión" : "Empezá por esta misión"}
        </span>
        <span className="block text-sm font-bold text-stone-100">{mission.title}</span>
      </span>
      <span className="icon-[lucide--arrow-right] size-5 shrink-0 text-mantis-400" aria-hidden />
    </button>
  );
}

/** Una etapa del mapa: sus niveles, unidos por una línea que se colorea al avanzar. */
function LevelRow({
  title,
  progress,
  selected,
  onSelect,
}: {
  title: string;
  progress: LevelProgress[];
  selected: MissionLevel;
  onSelect: (level: MissionLevel) => void;
}) {
  return (
    <section aria-label={`Niveles: ${title}`} className="py-1.5">
      <h3 className="px-4 text-xs font-semibold text-stone-300">{title}</h3>
      <ol className="grid grid-cols-3 items-start px-2 pt-2">
        {progress.map(({ level, done, total, earned }, i) => (
          <li key={level.id} className="relative flex flex-col items-center">
            {i > 0 && (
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
                selected === level.id &&
                  "ring-2 ring-stone-300 ring-offset-2 ring-offset-stone-900",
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
    </section>
  );
}
